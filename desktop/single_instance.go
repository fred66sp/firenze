package main

const (
	appInstanceID  = "com.firenze.artestrategia"
	mainWindowName = "main"
)

type ventanaEnfocable interface {
	Restore()
	Focus()
}

// enfocarVentanaExistente restaura y enfoca la ventana de la instancia activa
// cuando se lanza una segunda; si aún no existe, no hace nada.
func enfocarVentanaExistente(obtener func() (ventanaEnfocable, bool)) {
	ventana, ok := obtener()
	if !ok || ventana == nil {
		return
	}
	ventana.Restore()
	ventana.Focus()
}
