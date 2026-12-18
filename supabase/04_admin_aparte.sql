-- =====================================================================
-- Fantasy CB Vila-seca · Cambio: cuenta de administrador aparte (18/12/2026)
--
-- Antes, los administradores eran David Quintana y Pol Roldan con sus
-- propias cuentas de jugador. Ahora hay una sola cuenta de administrador,
-- «Admin Fantasy», que no juega, no tiene quinteto y no sale en la
-- clasificación. Todos los demás juegan con cuentas normales.
--
-- Solo hace falta en una base de datos que ya existía antes del cambio.
-- Orden: 1) volver a ejecutar 01_schema.sql y 02_functions.sql enteros
-- (se pueden ejecutar más de una vez) y 2) ejecutar este archivo.
-- Después, registrar en la web la cuenta «Admin Fantasy» con su PIN.
-- =====================================================================

update settings set value = '["admin fantasy"]' where key = 'admins';

-- Quita el permiso a las cuentas de jugador y se lo da solo a la de admin
update participants
   set is_admin = name_key in (select jsonb_array_elements_text(setting_json('admins')))
 where true;

-- Por si la cuenta de admin ya existía con quinteto: se le quita
delete from lineup where participant_id in (select id from participants where is_admin);
