/**
 * INTERFAZ: todo lo que puede pelear (atacar y recibir daño).
 * La implementa la clase abstracta Personaje.
 */
export interface Combatiente {
  atacar(objetivo: Combatiente): void;
  recibirDano(cantidad: number): void;
  estaDerrotado(): boolean;
}
