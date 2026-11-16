<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class EventRegistration extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'user_id',
        'status',
        'attendance_status',
        'attended_at',
        'confirmed_by',
        'checkin_method',
        'qr_token',
        'registered_at',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'registered_at' => 'datetime',
            'cancelled_at'  => 'datetime',
            'attended_at'   => 'datetime',
        ];
    }

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($registration) {
            if (empty($registration->qr_token)) {
                $registration->qr_token = bin2hex(random_bytes(32));
            }
            if (empty($registration->attendance_status)) {
                $registration->attendance_status = 'registered';
            }
        });
    }

    /**
     * Relation : l'inscription concerne un événement.
     */
    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Relation : l'inscription appartient à un utilisateur.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relation : administrateur ayant confirmé la présence.
     */
    public function confirmedByUser()
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }
}
