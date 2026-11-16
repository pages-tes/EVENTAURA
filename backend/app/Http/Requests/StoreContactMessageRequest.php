<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreContactMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|max:255',
            'category' => 'required|string|in:Question,Suggestion,Réclamation,Demande d\'information,Signalement d\'un problème',
            'subject'  => 'required|string|max:255',
            'message'  => 'required|string|max:5000',
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'     => 'Le nom est obligatoire.',
            'email.required'    => 'L\'adresse email est obligatoire.',
            'email.email'       => 'L\'adresse email doit être valide.',
            'category.required' => 'La catégorie est obligatoire.',
            'category.in'       => 'Veuillez sélectionner une catégorie valide.',
            'subject.required'  => 'Le sujet est obligatoire.',
            'message.required'  => 'Le message est obligatoire.',
        ];
    }
}

