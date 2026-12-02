import { useCallback, useEffect, useState } from "react";
import {
  Alert, Box, CircularProgress, IconButton, MenuItem, Select, Stack, Switch, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography,
} from "@mui/material";
import { DeleteOutlineRounded } from "@mui/icons-material";
import { api } from "../../../../api/client";
import { useAuth } from "../../auth/useAuth";
import { ConfirmDialog } from "../../ui/ConfirmDialog";
import { panelSx } from "../../ui/fieldSx";
import { tableSx } from "../../ui/tableSx";

export const UsersTab = ({ notify, onChange }) => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api.get("/users");
      setUsers(r.users);
    } catch (e) {
      setError(e.message);
      setUsers([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const patch = async (u, body) => {
    setError("");
    try {
      const r = await api.patch(`/users/${u.id}`, body);
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, ...r.user } : x)));
      notify(`Usuario “${u.username}” actualizado.`);
      onChange();
    } catch (e) {
      setError(e.message);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/users/${toDelete.id}`);
      setUsers((prev) => prev.filter((x) => x.id !== toDelete.id));
      notify("Usuario eliminado.");
      onChange();
    } catch (e) {
      setError(e.message);
    }
    setDeleting(false);
    setToDelete(null);
  };

  if (users === null) {
    return <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress size={28} sx={{ color: "var(--amber)" }} /></Stack>;
  }

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
      <Box sx={{ ...panelSx, overflow: "hidden" }}>
        <TableContainer>
          <Table size="small" sx={tableSx}>
            <TableHead>
              <TableRow>
                <TableCell>USUARIO</TableCell>
                <TableCell>ROL</TableCell>
                <TableCell align="center">ACTIVO</TableCell>
                <TableCell align="right">GUARDADOS</TableCell>
                <TableCell align="right">SUGERENCIAS</TableCell>
                <TableCell>ALTA</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((u) => {
                const isMe = u.id === me.id;
                return (
                  <TableRow key={u.id} hover>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600, color: "var(--fg)", fontSize: "0.9rem" }}>
                        {u.username}
                        {isMe && <Box component="span" sx={{ ml: 1, fontFamily: "var(--mono)", fontSize: "0.62rem", color: "var(--amber)" }}>(tú)</Box>}
                      </Typography>
                      <Typography sx={{ fontSize: "0.76rem", color: "var(--muted)" }}>{u.email}</Typography>
                    </TableCell>
                    <TableCell>
                      <Select
                        size="small"
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => patch(u, { role: e.target.value })}
                        inputProps={{ "aria-label": `Rol de ${u.username}` }}
                        sx={{ fontFamily: "var(--mono)", fontSize: "0.78rem", minWidth: 100, "& fieldset": { borderColor: "var(--line)" } }}
                      >
                        <MenuItem value="user">user</MenuItem>
                        <MenuItem value="admin">admin</MenuItem>
                      </Select>
                    </TableCell>
                    <TableCell align="center">
                      <Switch
                        checked={u.isActive}
                        disabled={isMe}
                        onChange={(e) => patch(u, { isActive: e.target.checked })}
                        inputProps={{ "aria-label": `Cuenta activa de ${u.username}` }}
                        color="success"
                      />
                    </TableCell>
                    <TableCell align="right">{u.favorites}</TableCell>
                    <TableCell align="right">{u.suggestions}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{new Date(u.createdAt).toLocaleDateString("es")}</TableCell>
                    <TableCell align="right">
                      <Tooltip title={isMe ? "No puedes eliminarte" : "Eliminar usuario"}>
                        <span>
                          <IconButton size="small" disabled={isMe} onClick={() => setToDelete(u)} aria-label={`Eliminar a ${u.username}`} sx={{ color: "#F87171" }}>
                            <DeleteOutlineRounded fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <ConfirmDialog
        open={!!toDelete}
        danger
        busy={deleting}
        title="¿Eliminar este usuario?"
        text={toDelete ? `Se borrará la cuenta de “${toDelete.username}” junto con sus favoritos y sugerencias. No se puede deshacer.` : ""}
        confirmLabel="Eliminar"
        onConfirm={remove}
        onClose={() => setToDelete(null)}
      />
    </Box>
  );
};
