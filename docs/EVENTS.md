# Socket.io DOLAN

Connect to the same origin as the API with a signed JWT in the Socket.io auth payload:

```js
const socket = io(API_URL, { auth: { token } })
```

The REST bearer token is used for the socket handshake. Guru tokens can host sessions created by that guru. Student tokens can join only sessions belonging to the student's class.

| Event | Direction | Payload or response |
|---|---|---|
| `room:join` | client → server | `{ kodeRoom }`, ack `{ data, pesan }` |
| `room:player-joined` | server → room | `{ nama, tim }` |
| `game:start` | guru → server | `{}`, uses the session joined by the guru and its configured `jumlah_soal` |
| `question:show` | server → room | `{ nomor, soalId, teks, opsi, durasiDetik }`, never includes answer key |
| `answer:submit` | student → server | `{ soalId, opsiId, waktuMs, yakin }` |
| `answer:count` | server → room | `{ sudah, total }` |
| `answer:reveal` | guru → server | `{ soalId }`; server sends results after reveal |
| `answer:result` | server → answering student | `{ benar, poin, kunci, pembahasan }` |
| `leaderboard:update` | server → room | `[{ nama, poin }]` |
| `sawah:pick` | student → server | `{ baris, kolom }` |
| `sawah:update` | server → room | `{ petak, timGiliran }` |
| `question:next` | guru → server | `{}`; advances or ends the game |
| `game:end` | server → room | `{ juara, skorAkhir }` |

The server calculates answer points and persists each answer. Answer keys are sent only after the teacher's `answer:reveal`. Clients should handle acknowledgement objects because invalid operations return `{ data: null, pesan }`.

New Rebut Sawah sessions automatically receive 25 `petak_sawah` rows. Picking a cell is accepted only during an active Rebut Sawah session, and a cell can only be claimed once.
