<?php

namespace App\Services;

use ZipArchive;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportService
{
    /**
     * Entêtes officielles de l'exportation des membres.
     */
    protected static array $headers = [
        'Nom complet',
        'Adresse e-mail',
        'Numéro de carte étudiant',
        'Filière / Spécialité',
        'Année d\'étude',
        'Numéro de téléphone',
        'Statut de l\'adhésion',
        'Date d\'inscription',
    ];

    /**
     * Traduction des statuts d'adhésion en français.
     */
    protected static function formatStatus(?string $status): string
    {
        return match ($status) {
            'approved' => 'Validé',
            'pending'  => 'En attente',
            'rejected' => 'Refusé',
            default    => $status ?? 'Non renseigné',
        };
    }

    /**
     * Transformation d'un modèle StudentProfile en ligne de données brute.
     */
    protected static function mapMemberRow($member): array
    {
        return [
            $member->user->name ?? '—',
            $member->user->email ?? '—',
            $member->student_card_number ?? '—',
            $member->specialty ?? '—',
            $member->study_year ?? '—',
            $member->phone ?? 'Non renseigné',
            self::formatStatus($member->membership_status),
            $member->created_at ? $member->created_at->format('d/m/Y H:i') : '—',
        ];
    }

    /**
     * Exporte les adhérents au format CSV (compatible Microsoft Excel avec UTF-8 BOM).
     */
    public function exportCsv($membersCollection, string $filename = null): StreamedResponse
    {
        $filename = $filename ?? 'adherents_eventaura_' . date('Y-m-d_His') . '.csv';

        $headers = [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0',
        ];

        return response()->stream(function () use ($membersCollection) {
            $handle = fopen('php://output', 'w');

            // 1. Écriture du BOM UTF-8 (\xEF\xBB\xBF) indispensable pour qu'Excel ouvre le fichier en UTF-8 avec accents
            fprintf($handle, chr(0xEF) . chr(0xBB) . chr(0xBF));

            // 2. Entêtes de colonnes (séparateur point-virgule pour Excel français / européen)
            fputcsv($handle, self::$headers, ';');

            // 3. Écriture des données
            foreach ($membersCollection as $member) {
                fputcsv($handle, self::mapMemberRow($member), ';');
            }

            fclose($handle);
        }, 200, $headers);
    }

    /**
     * Exporte les adhérents au format Microsoft Excel (.xlsx) natif via ZipArchive.
     * Génère un classeur OpenXML standard sans dépendance externe lourde.
     */
    public function exportXlsx($membersCollection, string $filename = null): StreamedResponse
    {
        $filename = $filename ?? 'adherents_eventaura_' . date('Y-m-d_His') . '.xlsx';

        // Créer un fichier temporaire pour le classeur
        $tempFile = tempnam(sys_get_temp_dir(), 'xlsx_');

        $zip = new ZipArchive();
        if ($zip->open($tempFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            // En cas d'échec ZipArchive, repli automatique sur CSV
            return $this->exportCsv($membersCollection, str_replace('.xlsx', '.csv', $filename));
        }

        // 1. [Content_Types].xml
        $contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' .
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' .
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' .
            '<Default Extension="xml" ContentType="application/xml"/>' .
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' .
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' .
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' .
            '</Types>';
        $zip->addFromString('[Content_Types].xml', $contentTypes);

        // 2. _rels/.rels
        $rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' .
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' .
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' .
            '</Relationships>';
        $zip->addFromString('_rels/.rels', $rels);

        // 3. xl/_rels/workbook.xml.rels
        $wbRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' .
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' .
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' .
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' .
            '</Relationships>';
        $zip->addFromString('xl/_rels/workbook.xml.rels', $wbRels);

        // 4. xl/styles.xml (Style pour l'entête : fond doré EVENTAURA #B89560, texte blanc gras)
        $styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' .
            '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' .
            '<fonts count="2">' .
            '<font><sz val="11"/><name val="Calibri"/></font>' .
            '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>' .
            '</fonts>' .
            '<fills count="3">' .
            '<fill><patternFill patternType="none"/></fill>' .
            '<fill><patternFill patternType="gray125"/></fill>' .
            '<fill><patternFill patternType="solid"><fgColor rgb="FFB89560"/></patternFill></fill>' .
            '</fills>' .
            '<borders count="1">' .
            '<border><left/><right/><top/><bottom/></border>' .
            '</borders>' .
            '<cellStyleXfs count="1">' .
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>' .
            '</cellStyleXfs>' .
            '<cellXfs count="2">' .
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' .
            '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>' .
            '</cellXfs>' .
            '</styleSheet>';
        $zip->addFromString('xl/styles.xml', $styles);

        // 5. xl/workbook.xml
        $workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' .
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' .
            '<sheets>' .
            '<sheet name="Adhérents EVENTAURA" sheetId="1" r:id="rId1"/>' .
            '</sheets>' .
            '</workbook>';
        $zip->addFromString('xl/workbook.xml', $workbook);

        // 6. xl/worksheets/sheet1.xml (Feuille de données)
        $sheetData = '<sheetData>';

        // Ligne d'entête (row 1, style 1 = bold gold)
        $sheetData .= '<row r="1">';
        $colLetters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        foreach (self::$headers as $idx => $header) {
            $ref = $colLetters[$idx] . '1';
            $escaped = htmlspecialchars($header, ENT_XML1, 'UTF-8');
            $sheetData .= '<c r="' . $ref . '" t="inlineStr" s="1"><is><t>' . $escaped . '</t></is></c>';
        }
        $sheetData .= '</row>';

        // Données des membres
        $rowIndex = 2;
        foreach ($membersCollection as $member) {
            $sheetData .= '<row r="' . $rowIndex . '">';
            $rowValues = self::mapMemberRow($member);
            foreach ($rowValues as $colIdx => $val) {
                $ref = $colLetters[$colIdx] . $rowIndex;
                $escaped = htmlspecialchars((string) $val, ENT_XML1, 'UTF-8');
                $sheetData .= '<c r="' . $ref . '" t="inlineStr" s="0"><is><t>' . $escaped . '</t></is></c>';
            }
            $sheetData .= '</row>';
            $rowIndex++;
        }
        $sheetData .= '</sheetData>';

        // Largeur des colonnes pour un affichage propre
        $cols = '<cols>' .
            '<col min="1" max="1" width="28" customWidth="1"/>' . // Nom complet
            '<col min="2" max="2" width="32" customWidth="1"/>' . // Email
            '<col min="3" max="3" width="18" customWidth="1"/>' . // Carte ENS
            '<col min="4" max="4" width="26" customWidth="1"/>' . // Filière
            '<col min="5" max="5" width="16" customWidth="1"/>' . // Année
            '<col min="6" max="6" width="18" customWidth="1"/>' . // Téléphone
            '<col min="7" max="7" width="18" customWidth="1"/>' . // Statut
            '<col min="8" max="8" width="20" customWidth="1"/>' . // Date inscription
            '</cols>';

        $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' .
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' .
            $cols .
            $sheetData .
            '</worksheet>';
        $zip->addFromString('xl/worksheets/sheet1.xml', $sheetXml);

        $zip->close();

        // Réponse en streaming du fichier .xlsx généré
        $headers = [
            'Content-Type'        => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition' => 'attachment; filename="' . $filename . '"',
            'Content-Length'      => filesize($tempFile),
            'Pragma'              => 'no-cache',
            'Cache-Control'       => 'must-revalidate, post-check=0, pre-check=0',
            'Expires'             => '0',
        ];

        return response()->stream(function () use ($tempFile) {
            $handle = fopen($tempFile, 'rb');
            fpassthru($handle);
            fclose($handle);
            @unlink($tempFile);
        }, 200, $headers);
    }
}

