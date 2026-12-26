import { createContext } from 'react';

/**
 * Set by `ButtonGroup` and `Toolbar` so their buttons join into one control. It has its own file
 * because ejecting copies component files, and a copied context would no longer be shared.
 */
export const ButtonGroupContext = createContext(false);
