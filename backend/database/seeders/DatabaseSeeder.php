<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Event;
use App\Models\Announcement;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // =====================================================
        // 1. Compte Administrateur EVENTAURA
        // =====================================================
        $admin = User::create([
            'name'     => 'Admin EVENTAURA',
            'email'    => 'admin@eventaura.ma',
            'password' => bcrypt('Admin@2025'),
            'role'     => 'admin',
        ]);

        // =====================================================
        // 2. Événements EVENTAURA (données réelles du club)
        // =====================================================
        Event::create([
            'title'       => 'AURA DAY',
            'description' => 'Une journée exceptionnelle dédiée à la célébration de l\'esprit EVENTAURA. Activités variées, ateliers créatifs et moments de partage inoubliables entre les membres du club et la communauté universitaire de l\'ENS Casablanca.',
            'category'    => 'Culture',
            'location'    => 'ENS Casablanca',
            'event_date'  => '2026-03-15 09:00:00',
            'status'      => 'published',
        ]);

        Event::create([
            'title'       => 'Voyage à Ifrane, Michlifen et Azrou',
            'description' => 'Un voyage mémorable à travers les plus beaux paysages du Moyen Atlas marocain. Découverte d\'Ifrane, la « Petite Suisse » du Maroc, des pistes de Michlifen et de la cité historique d\'Azrou. Une expérience unique de cohésion et de découverte culturelle.',
            'category'    => 'Social',
            'location'    => 'Ifrane - Michlifen - Azrou',
            'event_date'  => '2026-01-20 07:00:00',
            'status'      => 'published',
        ]);

        Event::create([
            'title'       => 'AURA GAME',
            'description' => 'Compétition sportive inter-filières organisée à l\'ENS de Casablanca. Tournois de football, basketball et autres sports collectifs dans une ambiance festive et compétitive. Fair-play, esprit d\'équipe et dépassement de soi sont au rendez-vous.',
            'category'    => 'Sport',
            'location'    => 'Terrain sportif - ENS Casablanca',
            'event_date'  => '2026-04-10 14:00:00',
            'status'      => 'published',
        ]);

        Event::create([
            'title'       => 'Action Solidaire : Distribution de Ftour',
            'description' => 'Action caritative organisée pendant le mois sacré de Ramadan. Distribution de repas de Ftour aux personnes en situation de précarité, incarnant les valeurs de solidarité, de partage et de générosité du club EVENTAURA.',
            'category'    => 'Social',
            'location'    => 'Casablanca',
            'event_date'  => '2026-03-20 17:30:00',
            'status'      => 'published',
        ]);

        // =====================================================
        // 3. Annonces
        // =====================================================
        Announcement::create([
            'title'            => 'Appel aux candidatures : Commissions EVENTAURA 2026-2027',
            'content'          => 'Le bureau exécutif ouvre les recrutements pour les commissions Art, Culture, Sport, Logistique, Sponsoring et Média. Si vous avez la motivation et l\'envie de vivre une expérience associative marquante à l\'ENS Casablanca, déposez votre candidature via le formulaire de contact.',
            'publication_date' => '2026-11-01 10:00:00',
            'status'           => 'published',
        ]);

        Announcement::create([
            'title'            => 'Préparation de la 2ème édition de « AURA DAY »',
            'content'          => 'Après le franc succès de la première édition, toute l\'équipe prépare le retour de cette journée festive d\'intégration et d\'ateliers créatifs. Plus de détails seront communiqués très prochainement. Restez connectés !',
            'publication_date' => '2026-11-10 09:00:00',
            'status'           => 'published',
        ]);

        Announcement::create([
            'title'            => 'Lancement des préparatifs pour l\'action solidaire de Ramadan',
            'content'          => 'Fidèle à son engagement communautaire, EVENTAURA renouvelle son action de distribution de repas de Ftour. Un appel aux dons et aux bénévoles sera prochainement lancé au sein de l\'établissement. Ensemble, faisons la différence.',
            'publication_date' => '2026-11-12 08:00:00',
            'status'           => 'published',
        ]);
    }
}

