<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAnnouncementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'title'            => 'required|string|max:255',
            'content'          => 'required|string',
            'image'            => 'nullable',
            'image_file'       => 'nullable|file|mimes:jpg,jpeg,png,webp|max:2048',
            'remove_image'     => 'nullable|boolean',
            'publication_date' => 'nullable|date',
            'status'           => 'nullable|in:draft,published,archived',
        ];

        if ($this->hasFile('image')) {
            $rules['image'] = 'nullable|file|mimes:jpg,jpeg,png,webp|max:2048';
        } else {
            $rules['image'] = 'nullable|string|max:500';
        }

        if ($this->isMethod('put') || $this->isMethod('patch') || $this->has('_method')) {
            foreach ($rules as $field => $rule) {
                $rules[$field] = 'sometimes|' . $rule;
            }
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'title.required'   => 'Le titre est obligatoire.',
            'content.required' => 'Le contenu est obligatoire.',
            'image.mimes'      => 'L\'image doit être un fichier au format JPG, JPEG, PNG ou WEBP.',
            'image.max'        => 'L\'image ne doit pas dépasser 2 Mo (2048 Ko).',
            'image_file.mimes' => 'L\'image doit être un fichier au format JPG, JPEG, PNG ou WEBP.',
            'image_file.max'   => 'L\'image ne doit pas dépasser 2 Mo (2048 Ko).',
        ];
    }
}
