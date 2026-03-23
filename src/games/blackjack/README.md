# Blackjack (21) — API

Base URL: `http://localhost:3000/api`

---

## Flujo del juego

1. **Iniciar partida** → se reparten 2 cartas al jugador y 2 al dealer (1 oculta)
2. **Turno del jugador** → pedir carta (hit) o plantarse (stand)
3. **Turno del dealer** → juega automáticamente al hacer stand (pide carta mientras tenga < 17)
4. **Resultado** → se determina ganador

---

## Endpoints

### 1. Iniciar partida

```
POST /api/blackjack/start
Content-Type: application/json

{
  "userId": "test-user",
  "bet": 50
}
```

**Respuesta:** Estado del juego con las cartas repartidas. Solo se muestra 1 carta del dealer.

---

### 2. Pedir carta (Hit)

```
POST /api/blackjack/hit
Content-Type: application/json

{
  "userId": "test-user"
}
```

**Respuesta:** Estado actualizado. Si `status` = `"player_busted"` → perdiste.

---

### 3. Plantarse (Stand)

```
POST /api/blackjack/stand
Content-Type: application/json

{
  "userId": "test-user"
}
```

**Respuesta:** El dealer juega y se muestra el resultado final con todas las cartas.

---

### 4. Consultar partida activa

```
GET /api/blackjack/game/{userId}
```
