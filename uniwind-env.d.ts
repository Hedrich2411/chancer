/// <reference types="uniwind/types" />

// Permite el import por efecto secundario de la hoja global (`import "../global.css"`).
// Uniwind genera utilidades desde global.css; aquí solo declaramos el módulo para TS.
declare module "*.css";
