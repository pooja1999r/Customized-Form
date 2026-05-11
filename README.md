
## Module Structure

- `src/components/FormComponent.tsx`
  - Main dynamic form renderer.
  - Handles reducer-based form state, validation, errors, and submit flow.

- `src/constants/formJsonData.ts`
  - Form schema source of truth.
  - Defines sections, fields, types, required rules, and validation metadata.

- `src/constants/types.ts`
  - Shared TypeScript types for form schema and validation.
  - Includes section/field models and custom input typing.

- `src/App.jsx`
  - Root app container that mounts `FormComponent`.




