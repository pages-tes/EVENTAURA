<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = $this->user()->id;

        return [
            'student_card_number' => 'sometimes|string|max:50|unique:student_profiles,student_card_number,' . $this->route('student_profile') . ',id',
            'specialty'           => 'sometimes|string|max:255',
            'study_year'          => 'sometimes|string|max:50',
            'phone'               => 'nullable|string|max:20',
        ];
    }

    public function messages(): array
    {
        return [
            'student_card_number.unique' => 'Ce numéro de carte étudiant est déjà enregistré.',
        ];
    }
}

