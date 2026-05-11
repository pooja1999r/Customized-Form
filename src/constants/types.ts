import type { ReactNode } from 'react';

export type FieldValidationType = {
    requiredMessage?: string;
    pattern?: string;
    patternMessage?: string;
    minLength?: number;
    minLengthMessage?: string;
    maxLength?: number;
    maxLengthMessage?: string;
    minValue?: number;
    minValueMessage?: string;
    maxValue?: number;
    maxValueMessage?: string;
}

export type CustomInputPropsType = {
    field: FormFieldType;
    value: string | boolean;
    error?: string;
    onChange: (value: string | boolean) => void;
}

export type FormFieldType = {
    id: string;
    name: string;
    label: string;
    type: 'text' | 'number' | 'select' | 'checkbox';
    placeholder?: string;
    required?: boolean;
    options?: { label: string; value: string }[];
    maxLength?: number;
    min?: number;
    max?: number;
    validation?: FieldValidationType;
    customInput?: (props: CustomInputPropsType) => ReactNode;
}

export type ObjectFormSectionType = {
    id: string;
    title: string;
    type: 'object';
    fields: FormFieldType[];
}

export type ArrayFormSectionType = {
    id: string;
    title: string;
    type: 'array';
    repeatable: boolean;
    addButtonLabel: string;
    itemLabel: string;
    itemFields: FormFieldType[];
}

export type FormSectionType = ObjectFormSectionType | ArrayFormSectionType;

export type FormJsonType = {
    formId: string;
    title: string;
    submitLabel: string;
    sections: FormSectionType[];
}