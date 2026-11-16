<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'category',
        'location',
        'max_capacity',
        'event_date',
        'image',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'event_date'   => 'datetime',
            'max_capacity' => 'integer',
        ];
    }

    protected $appends = [
        'image_url',
        'registered_count',
        'is_full',
        'places_left',
    ];

    /**
     * URL publique complète de l'image (compatible fichier local et URL externe).
     */
    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image) {
            return null;
        }

        if (str_starts_with($this->image, 'http://') || str_starts_with($this->image, 'https://') || str_starts_with($this->image, 'data:')) {
            return $this->image;
        }

        return asset('storage/' . ltrim($this->image, '/'));
    }

    /**
     * Nombre d'inscriptions actives (confirmées).
     */
    public function getRegisteredCountAttribute(): int
    {
        return $this->registrations()->where('status', 'registered')->count();
    }

    /**
     * Indique si l'événement a atteint sa capacité maximale.
     */
    public function getIsFullAttribute(): bool
    {
        if ($this->max_capacity === null || $this->max_capacity <= 0) {
            return false;
        }
        return $this->registered_count >= $this->max_capacity;
    }

    /**
     * Nombre de places restantes (ou null si capacité illimitée).
     */
    public function getPlacesLeftAttribute(): ?int
    {
        if ($this->max_capacity === null || $this->max_capacity <= 0) {
            return null;
        }
        return max(0, $this->max_capacity - $this->registered_count);
    }

    /**
     * Inscriptions associées à cet événement.
     */
    public function registrations()
    {
        return $this->hasMany(EventRegistration::class);
    }

    /**
     * Photos de galerie associées à cet événement.
     */
    public function galleryImages()
    {
        return $this->hasMany(EventImage::class)->orderBy('display_order', 'asc');
    }

    /**
     * Utilisateurs activement inscrits.
     */
    public function registeredUsers()
    {
        return $this->belongsToMany(User::class, 'event_registrations')
                    ->wherePivot('status', 'registered')
                    ->withTimestamps();
    }
}
