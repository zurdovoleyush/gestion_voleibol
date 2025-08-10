

import React, { useState, useEffect, useCallback } from 'react';
import { Player, PlayerFormData, Gender, Institution } from '../types'; 
import { Button } from './ui/Button';
import { Input } from './ui/Input'; 
import { Select } from './ui/Select'; 
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';
import { ImageUpload } from './ui/ImageUpload';

const PLAYERS_STORAGE_KEY = 'sgfv_players';
const INSTITUTIONS_STORAGE_KEY_FOR_PLAYER_MANAGER = 'sgfv_institutions'; // Use the same key as InstitutionManager for consistency

const genderOptions = Object.values(Gender).map(g => ({ value: g, label: g }));
const positionOptions = [
    { value: 'Armador', label: 'Armador/a' },
    { value: 'Central', label: 'Central' },
    { value: 'Punta', label: 'Punta Receptor/a' },
    { value: 'Opuesto', label: 'Opuesto/a' },
    { value: 'Líbero', label: 'Líbero' },
    { value: 'Universal', label: 'Universal' },
    { value: 'Otro', label: 'Otro' },
];

const MOCK_INSTITUTIONS_INITIAL_SEED_PM: Institution[] = [
    { id: 'i1', name: 'Club Voleibol Central', address: '', city: '', province: '', email: '', phone: null, logo_url: null, is_approved: true },
    { id: 'i2', name: 'Academia Vóley Norte', address: '', city: '', province: '', email: '', phone: null, logo_url: null, is_approved: true },
    { id: 'i_atletico_sur', name: 'Club Atlético Vóley Sur', address: 'Av. del Deporte 404', city: 'Ciudad Sur', province: 'Provincia Austral', email: 'contacto@atlsvoley.com', phone: '321-987-6543', logo_url: null, is_approved: true },
];

const ALL_NEW_60_PLAYERS: Player[] = [
  // Club Voleibol Central (i1) - 15 players
  { id: "p_i1_f_1", first_name: "Ana", last_name: "García", id_document: "11000001A", birth_date: "2008-03-15", gender: Gender.FEMALE, photo_url: null, license_id: "CVC101", current_institution_id: "i1", jerseyNumber: "1", position: "Armador/a" },
  { id: "p_i1_f_2", first_name: "Beatriz", last_name: "Fernández", id_document: "11000002B", birth_date: "2009-07-22", gender: Gender.FEMALE, photo_url: null, license_id: "CVC102", current_institution_id: "i1", jerseyNumber: "2", position: "Central" },
  { id: "p_i1_f_3", first_name: "Carla", last_name: "López", id_document: "11000003C", birth_date: "2010-11-30", gender: Gender.FEMALE, photo_url: null, license_id: "CVC103", current_institution_id: "i1", jerseyNumber: "3", position: "Punta Receptor/a" },
  { id: "p_i1_f_4", first_name: "Diana", last_name: "Martínez", id_document: "11000004D", birth_date: "2008-01-10", gender: Gender.FEMALE, photo_url: null, license_id: "CVC104", current_institution_id: "i1", jerseyNumber: "4", position: "Opuesto/a" },
  { id: "p_i1_f_5", first_name: "Elena", last_name: "González", id_document: "11000005E", birth_date: "2009-05-18", gender: Gender.FEMALE, photo_url: null, license_id: "CVC105", current_institution_id: "i1", jerseyNumber: "5", position: "Líbero" },
  { id: "p_i1_f_6", first_name: "Fátima", last_name: "Rodríguez", id_document: "11000006F", birth_date: "2010-09-02", gender: Gender.FEMALE, photo_url: null, license_id: "CVC106", current_institution_id: "i1", jerseyNumber: "6", position: "Armador/a" },
  { id: "p_i1_f_7", first_name: "Gabriela", last_name: "Pérez", id_document: "11000007G", birth_date: "2008-02-25", gender: Gender.FEMALE, photo_url: null, license_id: "CVC107", current_institution_id: "i1", jerseyNumber: "7", position: "Central" },
  { id: "p_i1_f_8", first_name: "Heidi", last_name: "Sánchez", id_document: "11000008H", birth_date: "2009-06-12", gender: Gender.FEMALE, photo_url: null, license_id: "CVC108", current_institution_id: "i1", jerseyNumber: "8", position: "Punta Receptor/a" },
  { id: "p_i1_f_9", first_name: "Inés", last_name: "Ramírez", id_document: "11000009I", birth_date: "2010-10-20", gender: Gender.FEMALE, photo_url: null, license_id: "CVC109", current_institution_id: "i1", jerseyNumber: "9", position: "Opuesto/a" },
  { id: "p_i1_f_10", first_name: "Juana", last_name: "Flores", id_document: "11000010J", birth_date: "2008-04-05", gender: Gender.FEMALE, photo_url: null, license_id: "CVC110", current_institution_id: "i1", jerseyNumber: "10", position: "Líbero" },
  { id: "p_i1_f_11", first_name: "Karla", last_name: "Gómez", id_document: "11000011K", birth_date: "2009-08-14", gender: Gender.FEMALE, photo_url: null, license_id: "CVC111", current_institution_id: "i1", jerseyNumber: "11", position: "Armador/a" },
  { id: "p_i1_f_12", first_name: "Lorena", last_name: "Díaz", id_document: "11000012L", birth_date: "2010-12-01", gender: Gender.FEMALE, photo_url: null, license_id: "CVC112", current_institution_id: "i1", jerseyNumber: "12", position: "Central" },
  { id: "p_i1_f_13", first_name: "Mónica", last_name: "Vázquez", id_document: "11000013M", birth_date: "2008-03-19", gender: Gender.FEMALE, photo_url: null, license_id: "CVC113", current_institution_id: "i1", jerseyNumber: "13", position: "Punta Receptor/a" },
  { id: "p_i1_f_14", first_name: "Nadia", last_name: "Moreno", id_document: "11000014N", birth_date: "2009-07-28", gender: Gender.FEMALE, photo_url: null, license_id: "CVC114", current_institution_id: "i1", jerseyNumber: "14", position: "Opuesto/a" },
  { id: "p_i1_f_15", first_name: "Olga", last_name: "Jiménez", id_document: "11000015O", birth_date: "2010-11-08", gender: Gender.FEMALE, photo_url: null, license_id: "CVC115", current_institution_id: "i1", jerseyNumber: "15", position: "Líbero" },
  
  // Academia Vóley Norte (i2) - 15 players
  { id: "p_i2_f_1", first_name: "Patricia", last_name: "Alvarez", id_document: "22000001A", birth_date: "2008-04-10", gender: Gender.FEMALE, photo_url: null, license_id: "AVN101", current_institution_id: "i2", jerseyNumber: "1", position: "Armador/a" },
  { id: "p_i2_f_2", first_name: "Raquel", last_name: "Romero", id_document: "22000002B", birth_date: "2009-08-15", gender: Gender.FEMALE, photo_url: null, license_id: "AVN102", current_institution_id: "i2", jerseyNumber: "2", position: "Central" },
  { id: "p_i2_f_3", first_name: "Sandra", last_name: "Navarro", id_document: "22000003C", birth_date: "2010-12-25", gender: Gender.FEMALE, photo_url: null, license_id: "AVN103", current_institution_id: "i2", jerseyNumber: "3", position: "Punta Receptor/a" },
  { id: "p_i2_f_4", first_name: "Teresa", last_name: "Ruiz", id_document: "22000004D", birth_date: "2008-02-20", gender: Gender.FEMALE, photo_url: null, license_id: "AVN104", current_institution_id: "i2", jerseyNumber: "4", position: "Opuesto/a" },
  { id: "p_i2_f_5", first_name: "Úrsula", last_name: "Serrano", id_document: "22000005E", birth_date: "2009-06-28", gender: Gender.FEMALE, photo_url: null, license_id: "AVN105", current_institution_id: "i2", jerseyNumber: "5", position: "Líbero" },
  { id: "p_i2_f_6", first_name: "Verónica", last_name: "Blanco", id_document: "22000006F", birth_date: "2010-10-12", gender: Gender.FEMALE, photo_url: null, license_id: "AVN106", current_institution_id: "i2", jerseyNumber: "6", position: "Armador/a" },
  { id: "p_i2_f_7", first_name: "Ximena", last_name: "Molina", id_document: "22000007G", birth_date: "2008-03-01", gender: Gender.FEMALE, photo_url: null, license_id: "AVN107", current_institution_id: "i2", jerseyNumber: "7", position: "Central" },
  { id: "p_i2_f_8", first_name: "Yolanda", last_name: "Morales", id_document: "22000008H", birth_date: "2009-07-19", gender: Gender.FEMALE, photo_url: null, license_id: "AVN108", current_institution_id: "i2", jerseyNumber: "8", position: "Punta Receptor/a" },
  { id: "p_i2_f_9", first_name: "Zoe", last_name: "Ortega", id_document: "22000009I", birth_date: "2010-11-28", gender: Gender.FEMALE, photo_url: null, license_id: "AVN109", current_institution_id: "i2", jerseyNumber: "9", position: "Opuesto/a" },
  { id: "p_i2_f_10", first_name: "Alba", last_name: "Delgado", id_document: "22000010J", birth_date: "2008-05-11", gender: Gender.FEMALE, photo_url: null, license_id: "AVN110", current_institution_id: "i2", jerseyNumber: "10", position: "Líbero" },
  { id: "p_i2_f_11", first_name: "Berta", last_name: "Castro", id_document: "22000011K", birth_date: "2009-09-21", gender: Gender.FEMALE, photo_url: null, license_id: "AVN111", current_institution_id: "i2", jerseyNumber: "11", position: "Armador/a" },
  { id: "p_i2_f_12", first_name: "Celia", last_name: "Ortiz", id_document: "22000012L", birth_date: "2010-01-05", gender: Gender.FEMALE, photo_url: null, license_id: "AVN112", current_institution_id: "i2", jerseyNumber: "12", position: "Central" },
  { id: "p_i2_f_13", first_name: "Dolores", last_name: "Santos", id_document: "22000013M", birth_date: "2008-04-29", gender: Gender.FEMALE, photo_url: null, license_id: "AVN113", current_institution_id: "i2", jerseyNumber: "13", position: "Punta Receptor/a" },
  { id: "p_i2_f_14", first_name: "Estela", last_name: "Reyes", id_document: "22000014N", birth_date: "2009-08-08", gender: Gender.FEMALE, photo_url: null, license_id: "AVN114", current_institution_id: "i2", jerseyNumber: "14", position: "Opuesto/a" },
  { id: "p_i2_f_15", first_name: "Felisa", last_name: "Gallego", id_document: "22000015O", birth_date: "2010-12-18", gender: Gender.FEMALE, photo_url: null, license_id: "AVN115", current_institution_id: "i2", jerseyNumber: "15", position: "Líbero" },

  // Club AEP (i_aep) - 15 players
  { id: "p_aep_f_1", first_name: "Gloria", last_name: "Saez", id_document: "33000001A", birth_date: "2008-06-16", gender: Gender.FEMALE, photo_url: null, license_id: "AEP101", current_institution_id: "i_aep", jerseyNumber: "1", position: "Armador/a" },
  { id: "p_aep_f_2", first_name: "Herminia", last_name: "Vidal", id_document: "33000002B", birth_date: "2009-10-26", gender: Gender.FEMALE, photo_url: null, license_id: "AEP102", current_institution_id: "i_aep", jerseyNumber: "2", position: "Central" },
  { id: "p_aep_f_3", first_name: "Irene", last_name: "León", id_document: "33000003C", birth_date: "2011-02-04", gender: Gender.FEMALE, photo_url: null, license_id: "AEP103", current_institution_id: "i_aep", jerseyNumber: "3", position: "Punta Receptor/a" },
  { id: "p_aep_f_4", first_name: "Jimena", last_name: "Herrera", id_document: "33000004D", birth_date: "2008-03-12", gender: Gender.FEMALE, photo_url: null, license_id: "AEP104", current_institution_id: "i_aep", jerseyNumber: "4", position: "Opuesto/a" },
  { id: "p_aep_f_5", first_name: "Katia", last_name: "Marquez", id_document: "33000005E", birth_date: "2009-07-21", gender: Gender.FEMALE, photo_url: null, license_id: "AEP105", current_institution_id: "i_aep", jerseyNumber: "5", position: "Líbero" },
  { id: "p_aep_f_6", first_name: "Lidia", last_name: "Campos", id_document: "33000006F", birth_date: "2010-11-09", gender: Gender.FEMALE, photo_url: null, license_id: "AEP106", current_institution_id: "i_aep", jerseyNumber: "6", position: "Armador/a" },
  { id: "p_aep_f_7", first_name: "Manuela", last_name: "Vega", id_document: "33000007G", birth_date: "2008-04-15", gender: Gender.FEMALE, photo_url: null, license_id: "AEP107", current_institution_id: "i_aep", jerseyNumber: "7", position: "Central" },
  { id: "p_aep_f_8", first_name: "Noelia", last_name: "Fuentes", id_document: "33000008H", birth_date: "2009-08-24", gender: Gender.FEMALE, photo_url: null, license_id: "AEP108", current_institution_id: "i_aep", jerseyNumber: "8", position: "Punta Receptor/a" },
  { id: "p_aep_f_9", first_name: "Olivia", last_name: "Carrasco", id_document: "33000009I", birth_date: "2010-12-03", gender: Gender.FEMALE, photo_url: null, license_id: "AEP109", current_institution_id: "i_aep", jerseyNumber: "9", position: "Opuesto/a" },
  { id: "p_aep_f_10", first_name: "Pilar", last_name: "Diez", id_document: "33000010J", birth_date: "2008-06-05", gender: Gender.FEMALE, photo_url: null, license_id: "AEP110", current_institution_id: "i_aep", jerseyNumber: "10", position: "Líbero" },
  { id: "p_aep_f_11", first_name: "Quintina", last_name: "Caballero", id_document: "33000011K", birth_date: "2009-10-14", gender: Gender.FEMALE, photo_url: null, license_id: "AEP111", current_institution_id: "i_aep", jerseyNumber: "11", position: "Armador/a" },
  { id: "p_aep_f_12", first_name: "Rocío", last_name: "Nieto", id_document: "33000012L", birth_date: "2011-02-21", gender: Gender.FEMALE, photo_url: null, license_id: "AEP112", current_institution_id: "i_aep", jerseyNumber: "12", position: "Central" },
  { id: "p_aep_f_13", first_name: "Sara", last_name: "Reyes", id_document: "33000013M", birth_date: "2008-07-19", gender: Gender.FEMALE, photo_url: null, license_id: "AEP113", current_institution_id: "i_aep", jerseyNumber: "13", position: "Punta Receptor/a" },
  { id: "p_aep_f_14", first_name: "Triana", last_name: "Aguilar", id_document: "33000014N", birth_date: "2009-11-28", gender: Gender.FEMALE, photo_url: null, license_id: "AEP114", current_institution_id: "i_aep", jerseyNumber: "14", position: "Opuesto/a" },
  { id: "p_aep_f_15", first_name: "Valeria", last_name: "Pascual", id_document: "33000015O", birth_date: "2011-03-08", gender: Gender.FEMALE, photo_url: null, license_id: "AEP115", current_institution_id: "i_aep", jerseyNumber: "15", position: "Líbero" },

  // Club Atlético Vóley Sur (i_atletico_sur) - 15 players
  { id: "p_asur_f_1", first_name: "Valentina", last_name: "Guzman", id_document: "44000001A", birth_date: "2008-03-15", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR101", current_institution_id: "i_atletico_sur", jerseyNumber: "1", position: "Armador/a" },
  { id: "p_asur_f_2", first_name: "Martina", last_name: "Escobar", id_document: "44000002B", birth_date: "2009-07-22", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR102", current_institution_id: "i_atletico_sur", jerseyNumber: "2", position: "Central" },
  { id: "p_asur_f_3", first_name: "Catalina", last_name: "Castillo", id_document: "44000003C", birth_date: "2010-11-30", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR103", current_institution_id: "i_atletico_sur", jerseyNumber: "3", position: "Punta Receptor/a" },
  { id: "p_asur_f_4", first_name: "Isabella", last_name: "Miranda", id_document: "44000004D", birth_date: "2008-01-10", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR104", current_institution_id: "i_atletico_sur", jerseyNumber: "4", position: "Opuesto/a" },
  { id: "p_asur_f_5", first_name: "Julieta", last_name: "Arias", id_document: "44000005E", birth_date: "2009-05-18", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR105", current_institution_id: "i_atletico_sur", jerseyNumber: "5", position: "Líbero" },
  { id: "p_asur_f_6", first_name: "Sofía", last_name: "Rojas", id_document: "44000006F", birth_date: "2010-09-02", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR106", current_institution_id: "i_atletico_sur", jerseyNumber: "6", position: "Armador/a" },
  { id: "p_asur_f_7", first_name: "Emma", last_name: "Sosa", id_document: "44000007G", birth_date: "2008-02-25", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR107", current_institution_id: "i_atletico_sur", jerseyNumber: "7", position: "Central" },
  { id: "p_asur_f_8", first_name: "Mía", last_name: "Bravo", id_document: "44000008H", birth_date: "2009-06-12", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR108", current_institution_id: "i_atletico_sur", jerseyNumber: "8", position: "Punta Receptor/a" },
  { id: "p_asur_f_9", first_name: "Renata", last_name: "Vera", id_document: "44000009I", birth_date: "2010-10-20", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR109", current_institution_id: "i_atletico_sur", jerseyNumber: "9", position: "Opuesto/a" },
  { id: "p_asur_f_10", first_name: "Amelia", last_name: "Figueroa", id_document: "44000010J", birth_date: "2008-04-05", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR110", current_institution_id: "i_atletico_sur", jerseyNumber: "10", position: "Líbero" },
  { id: "p_asur_f_11", first_name: "Luciana", last_name: "Parra", id_document: "44000011K", birth_date: "2009-08-14", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR111", current_institution_id: "i_atletico_sur", jerseyNumber: "11", position: "Armador/a" },
  { id: "p_asur_f_12", first_name: "Victoria", last_name: "Rivas", id_document: "44000012L", birth_date: "2010-12-01", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR112", current_institution_id: "i_atletico_sur", jerseyNumber: "12", position: "Central" },
  { id: "p_asur_f_13", first_name: "Regina", last_name: "Medina", id_document: "44000013M", birth_date: "2008-03-19", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR113", current_institution_id: "i_atletico_sur", jerseyNumber: "13", position: "Punta Receptor/a" },
  { id: "p_asur_f_14", first_name: "Samantha", last_name: "Ponce", id_document: "44000014N", birth_date: "2009-07-28", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR114", current_institution_id: "i_atletico_sur", jerseyNumber: "14", position: "Opuesto/a" },
  { id: "p_asur_f_15", first_name: "Jazmín", last_name: "Gallardo", id_document: "44000015O", birth_date: "2010-11-08", gender: Gender.FEMALE, photo_url: null, license_id: "ASUR115", current_institution_id: "i_atletico_sur", jerseyNumber: "15", position: "Líbero" },
];

const MOCK_PLAYERS_INITIAL_SEED: Player[] = [
    { id: 'p_jugador1', first_name: 'Laura', last_name: 'Jugadora', id_document: '11111111J', birth_date: '2000-01-01', gender: Gender.FEMALE, photo_url: null, license_id: 'JUG001', current_institution_id: 'i2', jerseyNumber: '7', position: 'Punta' },
    { id: 'p_clubadmin_1', first_name: 'Pedro', last_name: 'DelClub', id_document: '22222222C', birth_date: '1998-05-10', gender: Gender.MALE, photo_url: null, license_id: 'CLUB001', current_institution_id: 'i1', jerseyNumber: '10', position: 'Armador' },
    { id: 'p_clubadmin_2', first_name: 'Sofia', last_name: 'Clubera', id_document: '33333333S', birth_date: '1999-11-20', gender: Gender.FEMALE, photo_url: null, license_id: 'CLUB002', current_institution_id: 'i1', jerseyNumber: '5', position: 'Líbero' },
    ...ALL_NEW_60_PLAYERS,
];

const initialPlayerFormData: PlayerFormData = {
  first_name: '',
  last_name: '',
  id_document: '',
  birth_date: '',
  gender: Gender.MALE, 
  photo_url: null,
  license_id: '',
  current_institution_id: null,
  jerseyNumber: '',
  position: '',
};

interface PlayerManagerProps {
  currentUserRoleName: string | null;
  currentUserPrimaryInstitutionId: string | null;
  currentUserProfileId?: string; 
}

export const PlayerManager = ({ currentUserRoleName, currentUserPrimaryInstitutionId, currentUserProfileId }: PlayerManagerProps): JSX.Element => {
  const [allPlayers, setAllPlayers] = useState<Player[]>([]);
  const [viewablePlayers, setViewablePlayers] = useState<Player[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [formData, setFormData] = useState<PlayerFormData>(initialPlayerFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [institutionsList, setInstitutionsList] = useState<Institution[]>([]);

  const isSelfServiceRole = currentUserRoleName === 'Jugador';
  const isInstitutionAdmin = currentUserRoleName === 'Admin de Institución';
  const isSuperAdmin = currentUserRoleName === 'Super Administrador';

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedPlayersRaw = localStorage.getItem(PLAYERS_STORAGE_KEY);
      let loadedPlayers = storedPlayersRaw ? JSON.parse(storedPlayersRaw) : MOCK_PLAYERS_INITIAL_SEED;

      // Ensure the 60 test players exist, even if the user has old localStorage data
      const newPlayersToAdd = ALL_NEW_60_PLAYERS.filter(
          newPlayer => !loadedPlayers.some((p: Player) => p.id === newPlayer.id)
      );

      if (newPlayersToAdd.length > 0) {
          loadedPlayers = [...loadedPlayers, ...newPlayersToAdd];
      }
      
      setAllPlayers(loadedPlayers);
      
      const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY_FOR_PLAYER_MANAGER);
      setInstitutionsList(storedInstitutions ? JSON.parse(storedInstitutions) : MOCK_INSTITUTIONS_INITIAL_SEED_PM);

      // Seed localStorage if it was empty, now with the guaranteed full list
      if (!storedPlayersRaw) {
        localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(loadedPlayers));
      }
      if (!storedInstitutions) localStorage.setItem(INSTITUTIONS_STORAGE_KEY_FOR_PLAYER_MANAGER, JSON.stringify(MOCK_INSTITUTIONS_INITIAL_SEED_PM));

    } catch (error) {
      console.error("Error loading data from localStorage:", error);
      setAllPlayers(MOCK_PLAYERS_INITIAL_SEED);
      setInstitutionsList(MOCK_INSTITUTIONS_INITIAL_SEED_PM);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(allPlayers));
    }
  }, [allPlayers, isLoading]);
  
  // Filter viewable players based on role and current data
  useEffect(() => {
    let filtered = allPlayers;
    if (isSelfServiceRole && currentUserProfileId) {
        filtered = allPlayers.filter(p => p.id === currentUserProfileId);
    } else if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
        filtered = allPlayers.filter(p => p.current_institution_id === currentUserPrimaryInstitutionId);
    }
    setViewablePlayers(filtered);
  }, [allPlayers, isSelfServiceRole, currentUserProfileId, isInstitutionAdmin, currentUserPrimaryInstitutionId]);


  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
        ...prev, 
        [name]: (name === 'current_institution_id' && value === '') ? null : 
                 (name === 'jerseyNumber' && value === '') ? null :
                 (name === 'position' && value === '') ? null :
                 value as string | Gender 
    }));
  }, []);

  const handlePhotoSelect = useCallback((base64DataUrl: string | null) => {
    setFormData(prev => ({ ...prev, photo_url: base64DataUrl }));
  }, []);

  const openModalForCreate = useCallback(() => {
    if (isSelfServiceRole) return; 

    setEditingPlayer(null);
    let prefilledFormData = { ...initialPlayerFormData };
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
      prefilledFormData.current_institution_id = currentUserPrimaryInstitutionId;
    }
    setFormData(prefilledFormData);
    setIsModalOpen(true);
  }, [isSelfServiceRole, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const openModalForEdit = useCallback((player: Player) => {
    if (isSelfServiceRole && player.id !== currentUserProfileId) return; 
    if (isInstitutionAdmin && player.current_institution_id !== currentUserPrimaryInstitutionId) return; 

    setEditingPlayer(player);
    setFormData({
      first_name: player.first_name,
      last_name: player.last_name,
      id_document: player.id_document,
      birth_date: player.birth_date,
      gender: player.gender,
      photo_url: player.photo_url,
      license_id: player.license_id,
      current_institution_id: player.current_institution_id,
      jerseyNumber: player.jerseyNumber,
      position: player.position,
    });
    setIsModalOpen(true);
  }, [isSelfServiceRole, currentUserProfileId, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingPlayer(null);
  }, []);

  const handleSavePlayer = useCallback(() => {
    if (!formData.first_name.trim() || !formData.last_name.trim() || !formData.id_document.trim() || !formData.license_id.trim() || !formData.birth_date.trim() || !formData.gender) {
      alert('Nombre, Apellido, Documento, Licencia, Fecha de Nacimiento y Género son obligatorios.');
      return;
    }
    
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId && formData.current_institution_id !== currentUserPrimaryInstitutionId) {
      if (!editingPlayer) { 
        formData.current_institution_id = currentUserPrimaryInstitutionId;
      } else {
        alert("Error: No se puede cambiar la institución de este jugador desde este rol.");
        return;
      }
    }
    if (isSelfServiceRole && editingPlayer && editingPlayer.id === currentUserProfileId) {
        if (formData.current_institution_id !== editingPlayer.current_institution_id) {
            alert("No puedes cambiar tu institución asignada desde aquí.");
            formData.current_institution_id = editingPlayer.current_institution_id; 
        }
    }

    const playerData: Omit<Player, 'id'> = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        id_document: formData.id_document.trim(),
        birth_date: formData.birth_date,
        gender: formData.gender,
        photo_url: formData.photo_url,
        license_id: formData.license_id.trim(),
        current_institution_id: formData.current_institution_id,
        jerseyNumber: formData.jerseyNumber ? formData.jerseyNumber.trim() : null,
        position: formData.position ? formData.position.trim() : null,
    };
    
    if (editingPlayer) {
      setAllPlayers(prev =>
        prev.map(p => (p.id === editingPlayer.id ? { ...editingPlayer, ...playerData } : p))
      );
    } else {
      const newPlayer: Player = {
        id: `p_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...playerData,
      };
      setAllPlayers(prev => [newPlayer, ...prev]);
    }
    closeModal();
  }, [formData, editingPlayer, closeModal, isInstitutionAdmin, currentUserPrimaryInstitutionId, isSelfServiceRole, currentUserProfileId]);

  const handleDeletePlayerRequest = useCallback((playerToDelete: Player) => {
    if (isSelfServiceRole) return; 
    if (isInstitutionAdmin && playerToDelete.current_institution_id !== currentUserPrimaryInstitutionId) return;
    setShowDeleteConfirm(playerToDelete);
  }, [isSelfServiceRole, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setAllPlayers(prev => prev.filter(p => p.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);
  
  const institutionOptions = institutionsList.map(inst => ({ value: inst.id, label: inst.name }));
  const currentInstitutionNameForAdmin = 
        isInstitutionAdmin && currentUserPrimaryInstitutionId 
        ? institutionsList.find(inst => inst.id === currentUserPrimaryInstitutionId)?.name || 'Institución Desconocida' 
        : '';


  const columns: ColumnDefinition<Player>[] = [
    {
      key: 'photo_url',
      header: 'Foto',
      render: (player) => (
        player.photo_url ?
        <img src={player.photo_url} alt={`${player.first_name} ${player.last_name}`} className="h-10 w-10 rounded-full object-cover shadow-sm bg-gray-100"/> :
        <span className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-sm font-medium">
          {player.first_name.substring(0,1)}{player.last_name.substring(0,1)}
        </span>
      ),
      cellClassName: 'p-2'
    },
    { key: 'first_name', header: 'Nombre', cellClassName: 'font-semibold text-gray-900' },
    { key: 'last_name', header: 'Apellido' },
    { key: 'jerseyNumber', header: 'N° Cam.', render: (p) => p.jerseyNumber || '-' },
    { key: 'position', header: 'Posición', render: (p) => p.position || '-' },
    { key: 'gender', header: 'Género' },
    { key: 'id_document', header: 'Documento' },
    { 
      key: 'current_institution_id', 
      header: 'Institución', 
      render: (p) => institutionsList.find(inst => inst.id === p.current_institution_id)?.name || <span className="text-gray-400 italic">Sin Asignar</span> 
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          {isSelfServiceRole ? `Mi Perfil de Jugador: ${viewablePlayers[0]?.first_name || ''} ${viewablePlayers[0]?.last_name || ''}` : 'Gestionar Jugadores'}
        </h1>
        {!isSelfServiceRole && (
          <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
            Añadir Jugador
          </Button>
        )}
      </div>

      <Table<Player>
        columns={columns}
        data={viewablePlayers}
        onEdit={openModalForEdit}
        onDelete={isSelfServiceRole ? undefined : handleDeletePlayerRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage={isSelfServiceRole && viewablePlayers.length === 0 && !isLoading ? "No se encontró tu perfil de jugador." : "No se encontraron jugadores."}
        rowKey="id"
      />

      {isModalOpen && (
        <Modal isOpen={isModalOpen} onClose={closeModal} title={editingPlayer ? 'Editar Jugador' : 'Añadir Nuevo Jugador'} size="2xl">
          <form onSubmit={(e) => { e.preventDefault(); handleSavePlayer(); }} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
              <Input
                label="Nombre"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                required
                autoFocus
              />
              <Input
                label="Apellido"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
              <Input
                label="Documento de Identidad (DNI/Pasaporte)"
                id="id_document"
                name="id_document"
                value={formData.id_document}
                onChange={handleInputChange}
                required
                disabled={isSelfServiceRole && !!editingPlayer} // Player cannot change own document
              />
              <Input
                label="Fecha de Nacimiento"
                id="birth_date"
                name="birth_date"
                type="date"
                value={formData.birth_date}
                onChange={handleInputChange}
                required
                disabled={isSelfServiceRole && !!editingPlayer} // Player cannot change own birth date
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
              <Select
                label="Género"
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                options={genderOptions}
                required
                disabled={isSelfServiceRole && !!editingPlayer} // Player cannot change own gender
              />
              <Input
                label="Número de Licencia"
                id="license_id"
                name="license_id"
                value={formData.license_id}
                onChange={handleInputChange}
                required
                disabled={isSelfServiceRole && !!editingPlayer} // Player cannot change own license
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
              <Input
                label="N° de Camiseta (opcional)"
                id="jerseyNumber"
                name="jerseyNumber"
                value={formData.jerseyNumber || ''}
                onChange={handleInputChange}
                placeholder="Ej: 10"
              />
              <Select
                label="Posición (opcional)"
                id="position"
                name="position"
                value={formData.position || ''}
                onChange={handleInputChange}
                options={positionOptions}
                placeholder="Seleccione una posición"
              />
            </div>
            
            {isSuperAdmin && (
              <Select
                  label="Institución Actual (opcional)"
                  id="current_institution_id"
                  name="current_institution_id"
                  value={formData.current_institution_id || ''}
                  onChange={handleInputChange}
                  options={institutionOptions}
                  placeholder="Seleccione una institución"
              />
            )}
            {isInstitutionAdmin && (
              <Input
                label="Institución Actual"
                id="current_institution_id_display_inst_admin"
                name="current_institution_id_display_inst_admin"
                value={currentInstitutionNameForAdmin}
                disabled
              />
            )}
            {isSelfServiceRole && editingPlayer && (
                 <Input
                    label="Institución Actual"
                    id="current_institution_id_display_player"
                    name="current_institution_id_display_player"
                    value={institutionsList.find(inst => inst.id === editingPlayer.current_institution_id)?.name || 'No asignada'}
                    disabled
                 />
            )}
            
            <ImageUpload
              id="photo_url"
              label="Foto del Jugador (opcional)"
              currentImageUrl={formData.photo_url}
              onFileSelect={handlePhotoSelect}
              aspectRatio="square"
              altText={`Foto de ${formData.first_name} ${formData.last_name}`}
              placeholderIcon={<i className="fas fa-user-circle text-4xl text-gray-400"></i>}
            />
            <div className="flex justify-end space-x-3 pt-3">
              <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
              <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                  {editingPlayer ? 'Guardar Cambios' : 'Crear Jugador'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {showDeleteConfirm && !isSelfServiceRole && (
        <Modal
          isOpen={!!showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirmar Eliminación"
          size="md"
          footer={
            <>
              <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
                Eliminar Jugador
              </Button>
            </>
          }
        >
          <p className="text-gray-700 text-sm">
            ¿Estás seguro de que quieres eliminar al jugador <strong className="font-medium">"{showDeleteConfirm?.first_name} {showDeleteConfirm?.last_name}"</strong>?
          </p>
        </Modal>
      )}
      <style>{`
        .animate-fade-in-slow { animation: fade-in 0.5s ease-out forwards; }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};