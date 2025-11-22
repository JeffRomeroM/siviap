import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Con Service Role Key
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Endpoint para crear usuarios asociados a un negocio
app.post("/create-user", async (req, res) => {
  const { email, password, business_id } = req.body;

  if (!email || !password || !business_id) {
    return res.status(400).json({ error: "Faltan datos requeridos" });
  }

  try {
    // Crear usuario con verificación por email
    const { data: user, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: false, // Supabase enviará email de verificación
    });

    if (error) throw error;

    // Asociar al negocio en la tabla users
    const { error: insertError } = await supabase
      .from("users")
      .insert([{ id: user.id, email, business_id }]);

    if (insertError) throw insertError;

    res.json({ message: "Usuario creado correctamente", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
