<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'student_card_number',
        'specialty',
        'study_year',
        'phone',
        'membership_status',
    ];

    /**
     * Relation : le profil étudiant appartient à un utilisateur.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

