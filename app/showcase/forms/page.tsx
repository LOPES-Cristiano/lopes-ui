"use client";

import { useFormsSections } from "@/app/components/demos/forms";
import { DocsSections } from "@/app/showcase/_shared";

const ORDER = [
  "forms",
  "login-form",
  "otp-input",
  "password-strength",
  "price-input",
  "rich-text-editor",
  "textarea-field",
  "radio-group-field",
  "segmented-control",
  "slider-field",
  "input-group",
  "date-range-picker",
  "rating-field",
  "filter-chips",
  "tags-input",
  "mentions-field",
  "color-picker-field",
  "cascader-field",
  "tree-select-field",
  "file-dropzone",
  "signature-pad",
  "inline-edit",
  "field-set",
];

export default function Page() {
  const sections = useFormsSections();
  return <DocsSections sections={sections} order={ORDER} />;
}
