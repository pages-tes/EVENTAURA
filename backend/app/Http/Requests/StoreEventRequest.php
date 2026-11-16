<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'title'        => 'required|string|max:255',
            'description'  => 'required|string',
            'category'     => 'required|in:Art,Culture,Sport,Social',
            'location'     => 'required|string|max:255',
            'max_capacity' => 'nullable|integer|min:1|max:50000',
            'event_date'   => 'required|date',
            'image'        => 'nullable',
            'image_file'   => 'nullable|file|mimes:jpg,jpeg,png,webp|max:2048',
            'remove_image' => 'nullable|boolean',
            'status'       => 'nullable|in:draft,published,cancelled,completed',
        ];

        // Si 'image' est envoyé en tant que fichier (upload direct sous la clé image)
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
            'title.required'        => 'Le titre est obligatoire.',
            'description.required'  => 'La description est obligatoire.',
            'category.required'     => 'La catégorie est obligatoire.',
            'category.in'           => 'La catégorie doit être : Art, Culture, Sport ou Social.',
            'location.required'     => 'Le lieu est obligatoire.',
            'event_date.required'   => 'La date est obligatoire.',
            'event_date.date'       => 'Le format de date est invalide.',
            'image.mimes'           => 'L\'image doit être un fichier au format JPG, JPEG, PNG ou WEBP.',
            'image.max'             => 'L\'image ne doit pas dépasser 2 Mo (2048 Ko).',
            'image_file.mimes'      => 'L\'image doit être un fichier au format JPG, JPEG, PNG ou WEBP.',
            'image_file.max'        => 'L\'image ne doit pas dépasser 2 Mo (2048 Ko).',
        ];
    }
}
