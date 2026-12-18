import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AppError } from "./errors";
import { validarTransicionEstado } from "./business";

describe("transiciones de estado", () => {
  it("permite pasar de pendiente a en_proceso", () => {
    const resultado = validarTransicionEstado("pendiente", "en_proceso");
    assert.equal(resultado, "en_proceso");
  });

  it("permite pasar de en_proceso a finalizada", () => {
    const resultado = validarTransicionEstado("en_proceso", "finalizada");
    assert.equal(resultado, "finalizada");
  });

  it("rechaza pasar de pendiente a finalizada", () => {
    assert.throws(
      () => validarTransicionEstado("pendiente", "finalizada"),
      (error: unknown) =>
        error instanceof AppError &&
        error.status === 400 &&
        error.code === "TRANSICION_NO_PERMITIDA",
    );
  });

  it("rechaza modificar una solicitud finalizada", () => {
    assert.throws(
      () => validarTransicionEstado("finalizada", "en_proceso"),
      (error: unknown) =>
        error instanceof AppError && error.code === "TRANSICION_NO_PERMITIDA",
    );
  });
});
