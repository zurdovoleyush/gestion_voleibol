

import React, { useState, useEffect, useCallback } from 'react';
import { 
    PlayerPass, 
    PlayerPassFormData, 
    PlayerPassStatus, 
    PassType, 
    Player, 
    Season, 
    Institution,
    Gender 
} from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const PLAYER_PASSES_STORAGE_KEY = 'sgfv_player_passes';
const PLAYERS_STORAGE_KEY_PPM = 'sgfv_players'; // For consistency
const SEASONS_STORAGE_KEY_PPM = 'sgfv_seasons'; // For consistency
const INSTITUTIONS_STORAGE_KEY_PPM = 'sgfv_institutions'; // For consistency


const ALL_NEW_60_PLAYERS_PPM: Player[] = [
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


// --- Mock Data Fallbacks (if localStorage is empty) ---
const MOCK_PLAYERS_INITIAL_SEED_PPM: Player[] = [
    { id: 'p_jugador1', first_name: 'Laura', last_name: 'Jugadora', id_document: '11111111J', birth_date: '2000-01-01', gender: Gender.FEMALE, photo_url: null, license_id: 'JUG001', current_institution_id: 'i2', jerseyNumber: '7', position: 'Punta' },
    { id: 'p_clubadmin_1', first_name: 'Pedro', last_name: 'DelClub', id_document: '22222222C', birth_date: '1998-05-10', gender: Gender.MALE, photo_url: null, license_id: 'CLUB001', current_institution_id: 'i1', jerseyNumber: '10', position: 'Armador' },
    { id: 'p_another', first_name: 'Luis', last_name: 'Otro', id_document: '44444444L', birth_date: '1999-03-15', gender: Gender.MALE, photo_url: null, license_id: 'OTRO001', current_institution_id: 'i2', jerseyNumber: '3', position: 'Central' },
    ...ALL_NEW_60_PLAYERS_PPM,
];
const MOCK_SEASONS_INITIAL_SEED_PPM: Season[] = [
    { id: 's1', name: 'Temporada 2023', start_date: '2023-01-01', end_date: '2023-12-31', is_active: false },
    { id: 's2', name: 'Temporada 2024', start_date: '2024-01-01', end_date: '2024-12-31', is_active: true },
];
const MOCK_INSTITUTIONS_INITIAL_SEED_PPM: Institution[] = [
    { id: 'i1', name: 'Club Voleibol Central', address: 'Av. Principal 123', city: 'Ciudad Central', province: 'Provincia Central', email: 'admin@cvcentral.com', phone: '123-456-7890', logo_url: null, is_approved: true },
    { id: 'i2', name: 'Academia Vóley Norte', address: 'Calle Norte 456', city: 'Ciudad Norte', province: 'Provincia Norte', email: 'contacto@academianorte.com', phone: '987-654-3210', logo_url: null, is_approved: true },
    { id: 'i_aep', name: 'Club AEP', address: 'Calle Falsa 123', city: 'Ciudad AEP', province: 'Provincia AEP', email: 'info@clubaep.com', phone: '555-0123', logo_url: null, is_approved: true },
    { id: 'i3', name: 'Escuela Deportiva Sur (No Aprobada)', address: 'Ruta Sur 789', city: 'Ciudad Sur', province: 'Provincia Sur', email: 'info@edsur.com', phone: '321-654-0987', logo_url: null, is_approved: false },
    { id: 'i_atletico_sur', name: 'Club Atlético Vóley Sur', address: 'Av. del Deporte 404', city: 'Ciudad Sur', province: 'Provincia Austral', email: 'contacto@atlsvoley.com', phone: '321-987-6543', logo_url: null, is_approved: true },
];

const MOCK_PLAYER_PASSES_INITIAL_SEED = (players: Player[], seasons: Season[], institutions: Institution[]): PlayerPass[] => {
    // Robust check using optional chaining to prevent crashes if arrays or their elements are missing.
    if (!players?.[1] || !seasons?.[1] || !institutions?.[1]) {
        return [];
    }
    return [
        { id: 'pp1', playerId: players[0].id, seasonId: seasons[1].id, originInstitutionId: institutions[1].id, destinationInstitutionId: institutions[0].id, passType: PassType.DEFINITIVE, requestDate: '2024-07-01', approvalDate: '2024-07-05', status: PlayerPassStatus.COMPLETED, startDate: '2024-08-01', endDate: null, notes: 'Pase definitivo a Club Central', documentUrl: null },
        { id: 'pp2', playerId: players[1].id, seasonId: seasons[1].id, originInstitutionId: null, destinationInstitutionId: institutions[0].id, passType: PassType.FIRST_REGISTRATION, requestDate: '2024-01-10', approvalDate: '2024-01-15', status: PlayerPassStatus.COMPLETED, startDate: '2024-02-01', endDate: null, notes: 'Primer registro en el club', documentUrl: null },
        { id: 'pp3', playerId: players[0].id, seasonId: seasons[0].id, originInstitutionId: institutions[0].id, destinationInstitutionId: institutions[1].id, passType: PassType.LOAN, requestDate: '2023-03-01', approvalDate: '2023-03-05', status: PlayerPassStatus.PENDING, startDate: '2023-03-10', endDate: '2023-06-30', notes: 'Préstamo a Academia Norte', documentUrl: null },
    ];
};


const initialPlayerPassFormData: PlayerPassFormData = {
  playerId: null,
  seasonId: null,
  originInstitutionId: null,
  destinationInstitutionId: null,
  passType: '',
  requestDate: new Date().toISOString().split('T')[0], 
  approvalDate: null,
  status: PlayerPassStatus.PENDING,
  startDate: new Date().toISOString().split('T')[0], 
  endDate: null,
  notes: '',
  documentUrl: '',
};

const passTypeOptions = Object.values(PassType).map(pt => ({ value: pt, label: pt.replace(/([A-Z])/g, ' $1').trim() }));
const passStatusOptions = Object.values(PlayerPassStatus).map(ps => ({ value: ps, label: ps.replace(/([A-Z_])/g, ' $1').replace(/_/g, ' ').trim() }));

interface PlayerPassManagerProps {
  currentUserRoleName: string | null;
  currentUserPrimaryInstitutionId: string | null;
  currentUserProfileId?: string;
}

export const PlayerPassManager = ({ currentUserRoleName, currentUserPrimaryInstitutionId, currentUserProfileId }: PlayerPassManagerProps): JSX.Element => {
  const [allPlayerPasses, setAllPlayerPasses] = useState<PlayerPass[]>([]);
  const [viewablePlayerPasses, setViewablePlayerPasses] = useState<PlayerPass[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPass, setEditingPass] = useState<PlayerPass | null>(null);
  const [formData, setFormData] = useState<PlayerPassFormData>(initialPlayerPassFormData);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<PlayerPass | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [playersList, setPlayersList] = useState<Player[]>([]);
  const [seasonsList, setSeasonsList] = useState<Season[]>([]);
  const [institutionsList, setInstitutionsList] = useState<Institution[]>([]);
  
  const isSelfServicePlayer = currentUserRoleName === 'Jugador';
  const isInstitutionAdmin = currentUserRoleName === 'Admin de Institución';

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedPasses = localStorage.getItem(PLAYER_PASSES_STORAGE_KEY);
      const storedPlayers = localStorage.getItem(PLAYERS_STORAGE_KEY_PPM);
      const storedSeasons = localStorage.getItem(SEASONS_STORAGE_KEY_PPM);
      const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY_PPM);

      const loadedPlayers = storedPlayers ? JSON.parse(storedPlayers) : MOCK_PLAYERS_INITIAL_SEED_PPM;
      const loadedSeasons = storedSeasons ? JSON.parse(storedSeasons) : MOCK_SEASONS_INITIAL_SEED_PPM;
      const loadedInstitutions = storedInstitutions ? JSON.parse(storedInstitutions) : MOCK_INSTITUTIONS_INITIAL_SEED_PPM;
      
      setPlayersList(loadedPlayers);
      setSeasonsList(loadedSeasons);
      setInstitutionsList(loadedInstitutions);
      
      setAllPlayerPasses(storedPasses ? JSON.parse(storedPasses) : MOCK_PLAYER_PASSES_INITIAL_SEED(loadedPlayers, loadedSeasons, loadedInstitutions));

      if (!storedPasses) localStorage.setItem(PLAYER_PASSES_STORAGE_KEY, JSON.stringify(MOCK_PLAYER_PASSES_INITIAL_SEED(loadedPlayers, loadedSeasons, loadedInstitutions)));
      if (!storedPlayers) localStorage.setItem(PLAYERS_STORAGE_KEY_PPM, JSON.stringify(loadedPlayers));
      if (!storedSeasons) localStorage.setItem(SEASONS_STORAGE_KEY_PPM, JSON.stringify(loadedSeasons));
      if (!storedInstitutions) localStorage.setItem(INSTITUTIONS_STORAGE_KEY_PPM, JSON.stringify(loadedInstitutions));

    } catch (error) {
        console.error("Error loading data from localStorage:", error);
        setPlayersList(MOCK_PLAYERS_INITIAL_SEED_PPM);
        setSeasonsList(MOCK_SEASONS_INITIAL_SEED_PPM);
        setInstitutionsList(MOCK_INSTITUTIONS_INITIAL_SEED_PPM);
        setAllPlayerPasses(MOCK_PLAYER_PASSES_INITIAL_SEED(MOCK_PLAYERS_INITIAL_SEED_PPM, MOCK_SEASONS_INITIAL_SEED_PPM, MOCK_INSTITUTIONS_INITIAL_SEED_PPM));
    } finally {
        setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(PLAYER_PASSES_STORAGE_KEY, JSON.stringify(allPlayerPasses));
    }
  }, [allPlayerPasses, isLoading]);

  useEffect(() => {
    let filtered = allPlayerPasses;
    if (isSelfServicePlayer && currentUserProfileId) {
      filtered = allPlayerPasses.filter(p => p.playerId === currentUserProfileId);
    } else if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
      filtered = allPlayerPasses.filter(p => 
          p.originInstitutionId === currentUserPrimaryInstitutionId || 
          p.destinationInstitutionId === currentUserPrimaryInstitutionId
      );
    }
    setViewablePlayerPasses(filtered);
  }, [allPlayerPasses, isSelfServicePlayer, currentUserProfileId, isInstitutionAdmin, currentUserPrimaryInstitutionId]);


  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    let processedValue: string | null | PassType | PlayerPassStatus = value;
    if (name === 'playerId' || name === 'seasonId' || name === 'originInstitutionId' || name === 'destinationInstitutionId') {
        processedValue = value === '' ? null : value;
    } else if (name === 'passType' || name === 'status') {
        processedValue = value === '' ? '' : value as (PassType | PlayerPassStatus);
    } else if (name === 'approvalDate' || name === 'endDate') {
        processedValue = value === '' ? null : value;
    } else if (name === 'notes' || name === 'documentUrl') {
        processedValue = value === '' ? null : value;
    }

    setFormData(prev => ({ ...prev, [name]: processedValue }));
  }, []);

  const openModalForCreate = useCallback(() => {
    if (isSelfServicePlayer) return; 

    setEditingPass(null);
    const today = new Date().toISOString().split('T')[0];
    let prefilledFormData = {
        ...initialPlayerPassFormData,
        requestDate: today,
        startDate: today,
    };

    if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
        prefilledFormData.destinationInstitutionId = currentUserPrimaryInstitutionId;
    }

    setFormData(prefilledFormData);
    setIsModalOpen(true);
  }, [isSelfServicePlayer, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const openModalForEdit = useCallback((pass: PlayerPass) => {
    if (isSelfServicePlayer) return; 
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId && 
        pass.originInstitutionId !== currentUserPrimaryInstitutionId &&
        pass.destinationInstitutionId !== currentUserPrimaryInstitutionId) {
        return; 
    }

    setEditingPass(pass);
    setFormData({
        playerId: pass.playerId,
        seasonId: pass.seasonId,
        originInstitutionId: pass.originInstitutionId,
        destinationInstitutionId: pass.destinationInstitutionId,
        passType: pass.passType,
        requestDate: pass.requestDate,
        approvalDate: pass.approvalDate,
        status: pass.status,
        startDate: pass.startDate,
        endDate: pass.endDate,
        notes: pass.notes,
        documentUrl: pass.documentUrl
    });
    setIsModalOpen(true);
  }, [isSelfServicePlayer, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingPass(null);
  }, []);

  const handleSavePass = useCallback(() => {
    if (!formData.playerId || !formData.seasonId || !formData.destinationInstitutionId || !formData.passType || !formData.status) {
      alert('Jugador, Temporada, Institución Destino, Tipo de Pase y Estado son obligatorios.');
      return;
    }
    if (formData.passType !== PassType.FIRST_REGISTRATION && !formData.originInstitutionId) {
      alert('Institución Origen es obligatoria a menos que sea un "Primer Registro".');
      return;
    }

    if (isInstitutionAdmin && currentUserPrimaryInstitutionId) {
        if (!editingPass) { 
            if (formData.originInstitutionId !== currentUserPrimaryInstitutionId && formData.destinationInstitutionId !== currentUserPrimaryInstitutionId) {
                alert("Como Admin de Institución, el pase debe involucrar a su institución (ya sea origen o destino).");
                return;
            }
        } else { 
             if (editingPass.originInstitutionId !== currentUserPrimaryInstitutionId && editingPass.destinationInstitutionId !== currentUserPrimaryInstitutionId) {
                alert("No tiene permisos para modificar este pase."); 
                return;
             }
             if ( (editingPass.originInstitutionId === currentUserPrimaryInstitutionId && formData.originInstitutionId !== currentUserPrimaryInstitutionId && formData.destinationInstitutionId !== currentUserPrimaryInstitutionId ) ||
                  (editingPass.destinationInstitutionId === currentUserPrimaryInstitutionId && formData.destinationInstitutionId !== currentUserPrimaryInstitutionId && formData.originInstitutionId !== currentUserPrimaryInstitutionId ) ) {
                alert("No puede desvincular el pase de su institución.");
                return;
             }
        }
    }

    const passData = { ...formData } as Omit<PlayerPass, 'id'>; 
    if (passData.originInstitutionId === '') passData.originInstitutionId = null;
    if (passData.approvalDate === '') passData.approvalDate = null;
    if (passData.endDate === '') passData.endDate = null;
    if (passData.notes === '') passData.notes = null;
    if (passData.documentUrl === '') passData.documentUrl = null;

    if (editingPass) {
      setAllPlayerPasses(prev => prev.map(p => (p.id === editingPass.id ? { ...editingPass, ...passData } : p)));
    } else {
      const newPass: PlayerPass = {
        id: `pp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        ...passData,
      };
      setAllPlayerPasses(prev => [newPass, ...prev]);
    }
    closeModal();
  }, [formData, editingPass, closeModal, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const handleDeletePassRequest = useCallback((passToDelete: PlayerPass) => {
    if (isSelfServicePlayer) return;
    if (isInstitutionAdmin && currentUserPrimaryInstitutionId &&
        passToDelete.originInstitutionId !== currentUserPrimaryInstitutionId &&
        passToDelete.destinationInstitutionId !== currentUserPrimaryInstitutionId) {
        return; 
    }
    setShowDeleteConfirm(passToDelete);
  }, [isSelfServicePlayer, isInstitutionAdmin, currentUserPrimaryInstitutionId]);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setAllPlayerPasses(prev => prev.filter(p => p.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm]);

  const cancelDelete = useCallback(() => {
    setShowDeleteConfirm(null);
  }, []);

  const playerOptions = playersList.map(p => ({ value: p.id, label: `${p.first_name} ${p.last_name}` }));
  const seasonOptions = seasonsList.map(s => ({ value: s.id, label: s.name }));
  const institutionOptions = institutionsList.filter(i => i.is_approved).map(i => ({ value: i.id, label: i.name }));

  const columns: ColumnDefinition<PlayerPass>[] = [
    { 
      key: 'playerId', 
      header: 'Jugador', 
      render: (pass) => {
        const player = playersList.find(p => p.id === pass.playerId);
        return player ? `${player.first_name} ${player.last_name}` : 'Desconocido';
      },
      cellClassName: 'font-semibold text-gray-900'
    },
    { 
      key: 'originInstitutionId', 
      header: 'Inst. Origen', 
      render: (pass) => {
        if (!pass.originInstitutionId) return <span className="text-gray-400 italic">N/A (Primer Reg.)</span>;
        const institution = institutionsList.find(i => i.id === pass.originInstitutionId);
        return institution ? institution.name : 'Desconocida';
      } 
    },
    { 
      key: 'destinationInstitutionId', 
      header: 'Inst. Destino', 
      render: (pass) => {
        const institution = institutionsList.find(i => i.id === pass.destinationInstitutionId);
        return institution ? institution.name : 'Desconocida';
      } 
    },
    { 
      key: 'seasonId', 
      header: 'Temporada', 
      render: (pass) => {
        const season = seasonsList.find(s => s.id === pass.seasonId);
        return season ? season.name : 'Desconocida';
      }
    },
    { key: 'passType', header: 'Tipo', render: (pass) => passTypeOptions.find(opt => opt.value === pass.passType)?.label || pass.passType },
    { key: 'status', header: 'Estado', render: (pass) => <span className={`px-2 py-0.5 inline-flex text-xs leading-4 font-semibold rounded-full ${pass.status === PlayerPassStatus.COMPLETED ? 'bg-green-100 text-green-800' : pass.status === PlayerPassStatus.PENDING ? 'bg-yellow-100 text-yellow-800' : pass.status === PlayerPassStatus.REJECTED ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}>{passStatusOptions.find(opt => opt.value === pass.status)?.label || pass.status}</span> },
    { key: 'requestDate', header: 'Fec. Solicitud' },
    { key: 'startDate', header: 'Fec. Inicio' },
  ];

  return (
    <div className="space-y-6 animate-fade-in-slow">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            {isSelfServicePlayer ? `Mis Pases de Jugador` : 'Gestionar Pases de Jugadores'}
        </h1>
        {!isSelfServicePlayer && (
            <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>
            Registrar Pase
            </Button>
        )}
      </div>

      <Table<PlayerPass>
        columns={columns}
        data={viewablePlayerPasses}
        onEdit={isSelfServicePlayer ? undefined : openModalForEdit}
        onDelete={isSelfServicePlayer ? undefined : handleDeletePassRequest}
        isLoading={isLoading && !isModalOpen && !showDeleteConfirm}
        emptyStateMessage="No se encontraron pases."
        rowKey="id"
      />

      {isModalOpen && !isSelfServicePlayer && (
        <Modal isOpen={isModalOpen} onClose={closeModal} title={editingPass ? 'Editar Pase de Jugador' : 'Registrar Nuevo Pase'} size="2xl">
          <form onSubmit={(e) => { e.preventDefault(); handleSavePass(); }} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
              <Select label="Jugador" id="playerId" name="playerId" value={formData.playerId || ''} onChange={handleInputChange} options={playerOptions} placeholder="Seleccione un jugador" required />
              <Select label="Temporada" id="seasonId" name="seasonId" value={formData.seasonId || ''} onChange={handleInputChange} options={seasonOptions} placeholder="Seleccione una temporada" required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
              <Select label="Tipo de Pase" id="passType" name="passType" value={formData.passType} onChange={handleInputChange} options={passTypeOptions} placeholder="Seleccione tipo de pase" required />
              <Select 
                label="Institución Origen" 
                id="originInstitutionId" 
                name="originInstitutionId" 
                value={formData.originInstitutionId || ''} 
                onChange={handleInputChange} 
                options={institutionOptions} 
                placeholder="Seleccione institución (si aplica)"
                disabled={formData.passType === PassType.FIRST_REGISTRATION || (isInstitutionAdmin && formData.destinationInstitutionId === currentUserPrimaryInstitutionId)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
              <Select 
                label="Institución Destino" 
                id="destinationInstitutionId" 
                name="destinationInstitutionId" 
                value={formData.destinationInstitutionId || ''} 
                onChange={handleInputChange} 
                options={institutionOptions} 
                placeholder="Seleccione institución destino" 
                required 
                disabled={isInstitutionAdmin && formData.originInstitutionId === currentUserPrimaryInstitutionId}
              />
              <Select label="Estado del Pase" id="status" name="status" value={formData.status} onChange={handleInputChange} options={passStatusOptions} placeholder="Seleccione estado" required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
              <Input label="Fecha de Solicitud" id="requestDate" name="requestDate" type="date" value={formData.requestDate} onChange={handleInputChange} required />
              <Input label="Fecha de Inicio Efectiva" id="startDate" name="startDate" type="date" value={formData.startDate} onChange={handleInputChange} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
              <Input label="Fecha de Aprobación Final (opcional)" id="approvalDate" name="approvalDate" type="date" value={formData.approvalDate || ''} onChange={handleInputChange} />
              <Input 
                label="Fecha de Fin (para préstamos)" 
                id="endDate" 
                name="endDate" 
                type="date" 
                value={formData.endDate || ''} 
                onChange={handleInputChange} 
                disabled={formData.passType !== PassType.LOAN}
              />
            </div>
            <Textarea label="Notas (opcional)" id="notes" name="notes" value={formData.notes || ''} onChange={handleInputChange} rows={3} placeholder="Anotaciones adicionales sobre el pase..." />
            <Input label="URL Documento Adjunto (opcional)" id="documentUrl" name="documentUrl" value={formData.documentUrl || ''} onChange={handleInputChange} placeholder="https://ejemplo.com/documento.pdf" />
            
            <div className="flex justify-end space-x-3 pt-3">
              <Button type="button" variant="secondary" onClick={closeModal} disabled={false}>Cancelar</Button>
              <Button type="submit" variant="primary" isLoading={false} disabled={false}>
                  {editingPass ? 'Guardar Cambios' : 'Registrar Pase'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {showDeleteConfirm && !isSelfServicePlayer && (
        <Modal
          isOpen={!!showDeleteConfirm}
          onClose={cancelDelete}
          title="Confirmar Eliminación de Pase"
          size="md"
          footer={
            <>
              <Button variant="secondary" onClick={cancelDelete} disabled={false}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete} leftIcon={<i className="fas fa-trash-alt"></i>} isLoading={false} disabled={false}>
                Eliminar Pase
              </Button>
            </>
          }
        >
          <p className="text-gray-700 text-sm">
            ¿Estás seguro de que quieres eliminar el pase para el jugador <strong className="font-medium">"{playersList.find(p=>p.id === showDeleteConfirm?.playerId)?.first_name} {playersList.find(p=>p.id === showDeleteConfirm?.playerId)?.last_name}"</strong>?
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