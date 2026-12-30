// Each %s is replaced by the next value
export const fill = (text, ...values) => text.replace(/%s/g, () => values.shift());

export const APP_NAME = "Fedy";
