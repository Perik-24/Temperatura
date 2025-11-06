// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors'); // Necesario para permitir que React (que corre en un puerto) acceda a este servidor
const app = express();
const port = 3001; // El puerto al que apunta tu código React y ESP32

// Variable global para almacenar el último dato de telemetría recibido.
let latestTelemetry = { 
    temp: 0.0, 
    hum: 0.0, 
    time: "N/A" // Estado inicial antes de recibir el primer dato
};

// Configuración de middlewares
// Permite solicitudes CORS (crucero de dominios) desde tu navegador React
app.use(cors()); 
// Parsea el cuerpo de la solicitud entrante como JSON (lo que envía el ESP32)
app.use(bodyParser.json()); 

// 1. ENDPOINT PARA EL ESP32 (POST)
// El ESP32 envía sus lecturas aquí por HTTP POST.
app.post('/api/telemetry', (req, res) => {
    const { temp, hum } = req.body; // Extrae los datos del cuerpo de la solicitud

    if (temp !== undefined && hum !== undefined) {
        // Almacena el dato recibido
        latestTelemetry = {
            temp: parseFloat(temp).toFixed(1), // Asegura formato numérico
            hum: parseFloat(hum).toFixed(1),
            time: new Date().toLocaleTimeString() // Añade la hora local del servidor
        };
        console.log("Dato recibido del ESP32 y almacenado:", latestTelemetry);
        res.status(200).send("Telemetría recibida OK");
    } else {
        res.status(400).send("Error: Faltan los campos 'temp' o 'hum' en el JSON.");
    }
});

// 2. ENDPOINT PARA REACT (GET)
// La aplicación React consulta este endpoint repetidamente (polling) para obtener el último dato.
app.get('/api/latest', (req, res) => {
    // Devuelve el último dato almacenado
    res.json(latestTelemetry);
});


// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor intermedio corriendo. Escuchando en http://localhost:${port}`);
    console.log("¡Recuerda actualizar la IP en el código del ESP32!");
});