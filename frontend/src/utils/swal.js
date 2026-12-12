/**
 * Configured SweetAlert2 helper styled for FitZone's dark athletic theme.
 */
import Swal from "sweetalert2";

const baseOptions = {
  background: "#161923",
  color: "#f5f7fa",
  confirmButtonColor: "#ff5a1f",
  cancelButtonColor: "#232836",
};

export function showSuccessAlert(title, text) {
  return Swal.fire({
    ...baseOptions,
    title,
    text,
    icon: "success",
  });
}

export function showErrorAlert(title, text) {
  return Swal.fire({
    ...baseOptions,
    title,
    text,
    icon: "error",
  });
}

export function showInfoAlert(title, text) {
  return Swal.fire({
    ...baseOptions,
    title,
    text,
    icon: "info",
  });
}

export default Swal;
