<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('event_registrations', function (Blueprint $table) {
            $table->enum('attendance_status', ['registered', 'present', 'absent'])
                  ->default('registered')
                  ->after('status');
            $table->timestamp('attended_at')->nullable()->after('attendance_status');
            $table->foreignId('confirmed_by')->nullable()->after('attended_at')->constrained('users')->nullOnDelete();
            $table->enum('checkin_method', ['manual', 'qr'])->nullable()->after('confirmed_by');
            $table->string('qr_token', 64)->nullable()->unique()->after('checkin_method');
        });

        // Générer des jetons QR Code uniques pour les inscriptions existantes
        $existing = DB::table('event_registrations')->get();
        foreach ($existing as $reg) {
            DB::table('event_registrations')
                ->where('id', $reg->id)
                ->update([
                    'qr_token' => 'EVA-' . strtoupper(Str::random(12)) . '-' . $reg->id,
                ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('event_registrations', function (Blueprint $table) {
            $table->dropForeign(['confirmed_by']);
            $table->dropColumn([
                'attendance_status',
                'attended_at',
                'confirmed_by',
                'checkin_method',
                'qr_token',
            ]);
        });
    }
};
