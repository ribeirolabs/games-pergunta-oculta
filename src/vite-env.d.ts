/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly LLM_API_URL?: string;
  readonly LLM_MODEL?: string;
  readonly LLMP_MODEL?: string;
  readonly LLM_DISABLED?: string;
  readonly LLM_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

