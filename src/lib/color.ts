/** A color code typed in the admin (#RRGGBB), or the built-in color when it is empty or not a color code. */
export const hexOr = (value: string | undefined, fallback: string) => (/^#[0-9a-f]{6}$/i.test(value?.trim() ?? '') ? value!.trim() : fallback);
