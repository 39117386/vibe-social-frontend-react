import { useState } from "react";
import { Alert, Box, Button, TextField, Typography, useTheme } from "@mui/material";
import { Formik } from "formik";
import * as yup from "yup";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setLogin } from "state";
import { ADMIN_USER } from "../../constants/adminUser";

// Validacion minima para el formulario de login local.
const loginSchema = yup.object().shape({
  email: yup.string().email("invalid email").required("required"),
  password: yup.string().required("required"),
});

// Valores iniciales del formulario.
const initialValuesLogin = {
  email: "",
  password: "",
};

const AuthForm = () => {
  // Este estado muestra errores cuando las credenciales no coinciden.
  const [loginError, setLoginError] = useState("");
  const { palette } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Compara el email y la password con el admin predefinido.
  const login = async (values, onSubmitProps) => {
    const normalizedEmail = values.email.trim().toLowerCase();
    const normalizedPassword = values.password.trim();

    const isValidAdmin =
      normalizedEmail === ADMIN_USER.email.toLowerCase() &&
      normalizedPassword === ADMIN_USER.password;

    if (!isValidAdmin) {
      setLoginError("Credenciales incorrectas. Usa admin@gmail.com / Admin123.");
      onSubmitProps.setSubmitting(false);
      return;
    }

    // Se guarda la sesion en Redux y tambien en localStorage desde el reducer.
    dispatch(
      setLogin({
        user: {
          ...ADMIN_USER,
          password: undefined,
        },
        token: "movieflix-admin-token",
      })
    );

    setLoginError("");
    onSubmitProps.resetForm();
    navigate("/home");
  };

  const handleFormSubmit = async (values, onSubmitProps) => {
    try {
      await login(values, onSubmitProps);
    } catch (error) {
      setLoginError("No se pudo iniciar sesion. Intentalo nuevamente.");
      onSubmitProps.setSubmitting(false);
      console.error(error.message);
    }
  };

  return (
    <Formik
      initialValues={initialValuesLogin}
      onSubmit={handleFormSubmit}
      validationSchema={loginSchema}
    >
      {({ values, errors, touched, handleBlur, handleChange, handleSubmit }) => (
        <form onSubmit={handleSubmit}>
          {/* Credenciales visibles para facilitar las pruebas del frontend standalone. */}
          <Alert severity="info" sx={{ mb: "1.5rem" }}>
            Usuario admin: admin@gmail.com | Password: Admin123
          </Alert>

          {/* Error mostrado solo cuando falla la validacion del admin local. */}
          {loginError && (
            <Alert severity="error" sx={{ mb: "1.5rem" }}>
              {loginError}
            </Alert>
          )}

          <Box
            display="grid"
            gap="30px"
            gridTemplateColumns="repeat(4, minmax(0, 1fr))"
            sx={{ "& > div": { gridColumn: "span 4" } }}
          >
            <TextField
              label="Email"
              name="email"
              value={values.email}
              onBlur={handleBlur}
              onChange={(event) => {
                if (loginError) {
                  setLoginError("");
                }
                handleChange(event);
              }}
              error={Boolean(touched.email) && Boolean(errors.email)}
              helperText={touched.email && errors.email}
              sx={{ gridColumn: "span 4" }}
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              value={values.password}
              onBlur={handleBlur}
              onChange={(event) => {
                if (loginError) {
                  setLoginError("");
                }
                handleChange(event);
              }}
              error={Boolean(touched.password) && Boolean(errors.password)}
              helperText={touched.password && errors.password}
              sx={{ gridColumn: "span 4" }}
            />
          </Box>

          <Box>
            <Button
              fullWidth
              type="submit"
              sx={{
                m: "2rem 0",
                p: "1rem",
                backgroundColor: palette.primary.main,
                color: palette.background.alt,
                "&:hover": { color: palette.primary.main },
              }}
            >
              SIGN IN
            </Button>

            {/* Texto aclaratorio: no existe registro ni backend en esta version. */}
            <Typography color={palette.neutral.medium}>
              Inicio de sesion local sin registro ni backend.
            </Typography>
          </Box>
        </form>
      )}
    </Formik>
  );
};

export default AuthForm;
