import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './index.css';
import { Marco } from './componentes/Marco';
import { ConfirmarProvider } from './componentes/Confirmar';
import { DeshacerProvider } from './componentes/Deshacer';
import { Semana } from './paginas/Semana';
import { Bienvenida } from './paginas/Bienvenida';
import { Programas } from './paginas/Programas';
import { Cuaderno } from './paginas/Cuaderno';
import { ExploradorUC } from './paginas/ExploradorUC';
import { Asistente } from './paginas/Asistente';
import { AbrirPlanAnual, EditorPlanAnual, NuevoPlanAnual } from './paginas/EditorPlanAnual';
import { MisPlanificaciones } from './paginas/MisPlanificaciones';
import { CrearPlanificacion, NuevaPlanificacion } from './paginas/Nueva';
import { EditorPlanSemanal, NuevoPlanSemanal, PlanesSemanales } from './paginas/PlanSemanal';
import { HojasActividades } from './paginas/HojasActividades';
import { MiClase } from './paginas/MiClase';
import { Juicios } from './paginas/Juicios';
import { HorariosFijos } from './paginas/HorariosFijos';
import { Grupos } from './paginas/Grupos';
import { Seguimiento } from './paginas/Seguimiento';
import { ComoFunciona } from './paginas/ComoFunciona';
import { RespaldoYSeguridad } from './paginas/RespaldoYSeguridad';
import { GruposProvider } from './datos/grupos';
import { recuperarSinGuardar, vigilarCierre } from './datos/sesion';

void recuperarSinGuardar();
vigilarCierre();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfirmarProvider>
    <DeshacerProvider>
    <GruposProvider>
    <HashRouter>
      <Routes>
        <Route path="bienvenida" element={<Bienvenida />} />
        <Route element={<Marco />}>
          <Route index element={<Semana />} />
          <Route path="cuaderno" element={<Cuaderno />} />
          <Route path="programas" element={<Programas />} />
          <Route path="programas/:ucId" element={<ExploradorUC />} />
          <Route path="nueva" element={<NuevaPlanificacion />} />
          <Route path="nueva/:tipo" element={<CrearPlanificacion />} />
          <Route path="mis-planificaciones" element={<MisPlanificaciones />} />
          <Route path="planificacion/:id" element={<Asistente />} />
          <Route path="nuevo-plan-anual" element={<NuevoPlanAnual />} />
          <Route path="plan-anual" element={<AbrirPlanAnual />} />
          <Route path="plan-anual/:id" element={<EditorPlanAnual />} />
          <Route path="plan-semanal" element={<PlanesSemanales />} />
          <Route path="plan-semanal/:id" element={<EditorPlanSemanal />} />
          <Route path="nuevo-plan-semanal" element={<NuevoPlanSemanal />} />
          <Route path="horarios-fijos" element={<HorariosFijos />} />
          <Route path="actividades" element={<HojasActividades />} />
          <Route path="grupos" element={<Grupos />} />
          <Route path="clase" element={<MiClase />} />
          <Route path="juicios" element={<Juicios />} />
          <Route path="seguimiento" element={<Seguimiento />} />
          <Route path="como-funciona" element={<ComoFunciona />} />
          <Route path="respaldo" element={<RespaldoYSeguridad />} />
        </Route>
      </Routes>
    </HashRouter>
    </GruposProvider>
    </DeshacerProvider>
    </ConfirmarProvider>
  </StrictMode>,
);
