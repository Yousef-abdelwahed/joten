import { Collapse, Dropdown } from "bootstrap";

// Importing these registers Bootstrap's data-bs-toggle listeners
// (FAQ accordion, header dropdown). Do not import the full bundle.
export default defineNuxtPlugin(() => {
  return {
    provide: {
      bootstrap: { Collapse, Dropdown },
    },
  };
});
