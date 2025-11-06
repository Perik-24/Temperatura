import React, { useEffect, useState } from "react";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";

function App() {
  const [data, setData] = useState([]);
  
  // URL de NEGOCIACIÓN DE SIGNALR de tu Azure Function
  // Esta URL la obtienes de tu Azure Function (es el endpoint de 'negotiate')
  //const SIGNALR_NEGOTIATE_URL = "https://temperatura-auaqh2b8fybdb2c0.mexicocentral-01.azurewebsites.net/api/negotiate";

  useEffect(() => {
    // URL del servidor Express en tu PC
    const LOCAL_API_URL = 'http://localhost:3001/api/latest';
    
    // Función para obtener el último dato del servidor local
    const fetchData = async () => {
        try {
            const response = await fetch(LOCAL_API_URL); 
            const newReading = await response.json();

            // Verificar si hay datos válidos (el servidor Express envía "N/A" si está vacío)
            if (newReading && newReading.time !== "N/A") {
                
                // Preparar el objeto de lectura, el formato es idéntico al que SignalR enviaba
                const latestReading = {
                    time: newReading.time, 
                    // Aseguramos que los valores sean números antes de graficar
                    temp: parseFloat(newReading.temp).toFixed(1),
                    hum: parseFloat(newReading.hum).toFixed(1)
                };

                setData((prevData) => {
                    const updatedData = [...prevData, latestReading];
                    return updatedData.slice(-20); // Mantiene 20 puntos en la gráfica
                });
            }
        } catch (error) {
            // Este error ocurre si el servidor Express no está corriendo
            console.error("Error al obtener datos del servidor local. Asegúrate de que 'server.js' esté corriendo:", error);
        }
    };

    // 1. Ejecuta la función inmediatamente al cargar el componente.
    fetchData(); 

    // 2. Configura el Polling: Repite la llamada cada 10 segundos para simular el tiempo real.
    const intervalId = setInterval(fetchData, 10000);

    // Limpieza: Detener el polling al salir del componente
    return () => clearInterval(intervalId);
  }, []); 

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Temperatura y Humedad en Tiempo Real</h1>
      
      {/* Tu código de Recharts */}
      <LineChart width={900} height={300} data={data}>
        <Line type="monotone" dataKey="temp" stroke="#8884d8" />
        <Line type="monotone" dataKey="hum" stroke="#82ca9d" /> {/* Agregamos la línea de humedad */}
        <CartesianGrid stroke="#ccc" strokeDasharray="5 5" />
        <XAxis dataKey="time" />
        <YAxis />
        <Tooltip />
      </LineChart>

      {/* Mostrar datos actuales para depuración */}
      {data.length > 0 && (
          <p>Última lectura: Temp {data[data.length - 1].temp}°C | Hum {data[data.length - 1].hum}%</p>
      )}
    </div>
  );
}

export default App;