<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'                => 'required|string|max:255',
            'email'               => 'required|string|email|max:255|unique:users,email',
            'password'            => 'required|string|min:8|confirmed',
            'student_card_number' => 'required|string|max:50|unique:student_profiles,student_card_number',
            'specialty'           => 'required|string|max:255',
            'study_year'          => 'required|string|max:50',
            'phone'               => 'nullable|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'                     => 'Le nom est obligatoire.',
            'email.required'                    => 'L\'adresse email est obligatoire.',
            'email.email'                       => 'L\'adresse email doit être valide.',
            'email.unique'                      => 'Cette adresse email est déjà utilisée.',
            'password.required'                 => 'Le mot de passe est obligatoire.',
            'password.min'                      => 'Le mot de passe doit contenir au moins 8 caractères.',
            'password.confirmed'                => 'La confirmation du mot de passe ne correspond pas.',
            'student_card_number.required'      => 'Le numéro de carte étudiant est obligatoire.',
            'student_card_number.unique'        => 'Ce numéro de carte étudiant est déjà enregistré.',
            'specialty.required'                => 'La spécialité est obligatoire.',
            'study_year.required'               => 'L\'année d\'étude est obligatoire.',
        ];
    }
}

