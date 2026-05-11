import React, { useReducer, useState } from 'react';
import formJsonData from '../constants/formJsonData';
import { FormFieldType, FormSectionType } from '../constants/types';

type FormState = Record<string, string | boolean>;
type FormErrors = Record<string, string>;

type FormAction =
    | { type: 'SET_FIELD_VALUE'; payload: { name: string; value: string | boolean } }
    | { type: 'RESET_FORM'; payload: FormState };

const createInitialFormState = (): FormState => {
    const initialState: FormState = {};
    formJsonData.sections.forEach((section) => {
        const fields = section.type === 'object' ? section.fields : section.itemFields;
        fields.forEach((field) => {
            initialState[field.name] = field.type === 'checkbox' ? false : '';
        });
    });
    return initialState;
};

const initialFormState = createInitialFormState();

const formReducer = (state: FormState, action: FormAction): FormState => {
    switch (action.type) {
        case 'SET_FIELD_VALUE':
            return {
                ...state,
                [action.payload.name]: action.payload.value,
            };
        case 'RESET_FORM':
            return action.payload;
        default:
            return state;
    }
};

const FormComponent = () => {
    const [formState, dispatch] = useReducer(formReducer, initialFormState);
    const [formErrors, setFormErrors] = useState<FormErrors>({});
    const [isFormSubmitted, setIsFormSubmitted] = useState(false);

    const getAllFields = (): FormFieldType[] =>
        formJsonData.sections.flatMap((section) => (section.type === 'object' ? section.fields : section.itemFields));

    const validateField = (field: FormFieldType, value: string | boolean): string => {
        const validation = field.validation;
        const stringValue = typeof value === 'boolean' ? String(value) : value.trim();

        if (field.required) {
            if (field.type === 'checkbox') {
                if (!value) {
                    return validation?.requiredMessage ?? `${field.label} is required`;
                }
            } else if (stringValue.length === 0) {
                return validation?.requiredMessage ?? `${field.label} is required`;
            }
        }

        if (field.type !== 'checkbox' && stringValue.length > 0) {
            if (validation?.pattern) {
                const regex = new RegExp(validation.pattern);
                if (!regex.test(stringValue)) {
                    return validation.patternMessage ?? `Invalid ${field.label}`;
                }
            }

            if (validation?.minLength !== undefined && stringValue.length < validation.minLength) {
                return validation.minLengthMessage ?? `${field.label} must be at least ${validation.minLength} characters`;
            }

            if (validation?.maxLength !== undefined && stringValue.length > validation.maxLength) {
                return validation.maxLengthMessage ?? `${field.label} must be at most ${validation.maxLength} characters`;
            }

            if (field.type === 'number') {
                const numericValue = Number(stringValue);
                if (!Number.isNaN(numericValue)) {
                    if (validation?.minValue !== undefined && numericValue < validation.minValue) {
                        return validation.minValueMessage ?? `${field.label} must be at least ${validation.minValue}`;
                    }
                    if (validation?.maxValue !== undefined && numericValue > validation.maxValue) {
                        return validation.maxValueMessage ?? `${field.label} must be at most ${validation.maxValue}`;
                    }
                }
            }
        }

        return '';
    };

    const validateForm = (): FormErrors => {
        const errors: FormErrors = {};
        getAllFields().forEach((field) => {
            const fieldValue = formState[field.name];
            const errorMessage = validateField(field, fieldValue);
            if (errorMessage) {
                errors[field.name] = errorMessage;
            }
        });
        return errors;
    };

    const getNormalizedFieldValue = (field: FormFieldType, value: string | boolean): string | boolean => {
        if (field.type !== 'number' || typeof value !== 'string') {
            return value;
        }

        let normalizedValue = value;
        const minValue = field.validation?.minValue ?? field.min;
        if (minValue !== undefined && minValue >= 0) {
            normalizedValue = normalizedValue.replace(/-/g, '');
        }

        if (field.maxLength !== undefined) {
            normalizedValue = normalizedValue.replace(/\D/g, '').slice(0, field.maxLength);
        }

        return normalizedValue;
    };

    const handleSubmitForm = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const errors = validateForm();
        setFormErrors(errors);
        if (Object.keys(errors).length > 0) {
            setIsFormSubmitted(false);
            return;
        }
        setIsFormSubmitted(true);
        console.log('Form Data:', formState);
    };

    const handleFieldChange = (field: FormFieldType, value: string | boolean) => {
        const normalizedValue = getNormalizedFieldValue(field, value);
        dispatch({ type: 'SET_FIELD_VALUE', payload: { name: field.name, value: normalizedValue } });
        const fieldError = validateField(field, normalizedValue);
        setFormErrors((prev) => ({
            ...prev,
            [field.name]: fieldError,
        }));
    };

    const isFormValid = Object.keys(validateForm()).length === 0;

    return <div className="w-full h-full">
        <h1>Form Component</h1>
        <form
            id={formJsonData.formId}
            className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8 mt-8"
            onSubmit={handleSubmitForm}
        >
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
                {formJsonData.title}
            </h2>
            <section>
                {formJsonData.sections.map((section: FormSectionType) => (
                    <div key={section.id} className="mb-8">
                        <h3 className="text-lg font-medium text-black mb-4 border-b border-gray-200 pb-1 font-bold">
                            {section.title}
                        </h3>
                   
                   
                        {(section.type === 'object' ? section.fields : section.itemFields).map((field) => (
                            <div
                                key={field.id}
                                className="mb-5 flex flex-col gap-y-1"
                            >
                                {field.customInput ? (
                                    field.customInput({
                                        field,
                                        value: formState[field.name] ?? '',
                                        error: formErrors[field.name],
                                        onChange: (value) => handleFieldChange(field, value),
                                    })
                                ) : (
                                    <>
                                <label
                                    htmlFor={field.id}
                                    className="block text-sm font-medium text-gray-700 mb-1 text-start"
                                >
                                    {field.label}
                                    {field.required && <span className="text-red-500 ml-1">*</span>}
                                </label>
                                {field.type === 'select' && field.options ? (
                                    <select
                                        id={field.id}
                                        name={field.name}
                                        required={field.required}
                                        value={String(formState[field.name] ?? '')}
                                        onChange={(event) => handleFieldChange(field, event.target.value)}
                                        className="block w-full rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-3 py-2 bg-white text-gray-900"
                                    >
                                        {field.options.map((option) => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                ) : field.type === 'checkbox' ? (
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={field.id}
                                            name={field.name}
                                            required={field.required}
                                            checked={Boolean(formState[field.name])}
                                            onChange={(event) => handleFieldChange(field, event.target.checked)}
                                            className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                        />
                                        <label htmlFor={field.id} className="ml-2 text-sm text-gray-700">
                                            {field.label}
                                        </label>
                                    </div>
                                ) : (
                                    <>
                                        <input
                                            type={field.type}
                                            id={field.id}
                                            name={field.name}
                                            placeholder={field.placeholder}
                                            required={field.required}
                                            value={String(formState[field.name] ?? '')}
                                            onChange={(event) => handleFieldChange(field, event.target.value)}
                                            maxLength={field.maxLength}
                                            min={field.min !== undefined ? field.min : undefined}
                                            max={field.max !== undefined ? field.max : undefined}
                                            inputMode={field.type === 'number' ? 'numeric' : undefined}
                                            {...(field.options ? { list: `${field.id}-options` } : {})}
                                            className="block w-full rounded-md border border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-3 py-2"
                                        />
                                        {field.options && (
                                            <datalist id={`${field.id}-options`}>
                                                {field.options.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </datalist>
                                        )}
                                    </>
                                )}
                                    </>
                                )}
                                {formErrors[field.name] && (
                                    <p className="text-sm text-red-600 text-start">{formErrors[field.name]}</p>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </section>
            <button
                type="submit"
                disabled={!isFormValid}
                className={`w-full text-white font-semibold py-2 px-4 rounded-lg transition focus:outline-none focus:ring-2 mt-4 ${isFormValid
                    ? 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
                    : 'bg-gray-400 cursor-not-allowed focus:ring-gray-400'
                    }`}
            >
                {formJsonData.submitLabel}
            </button>
        </form>
 
        {isFormSubmitted && <div className="text-green-500">Form submitted</div>}
    </div>
}

export default FormComponent;