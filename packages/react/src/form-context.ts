import { createContext } from 'react';

// These have their own file so ejected and packaged components share them.

/** The nearest `Form` or `Field` around a control. A control in a form needs a field, because Base UI's form does not see it otherwise. */
export const FieldScopeContext = createContext<'form' | 'field' | null>(null);

/** Values by field name that replace what Base UI's form reads, for controls whose value is not the text in their input. */
export const FormValuesContext = createContext<Map<string, unknown> | null>(null);
