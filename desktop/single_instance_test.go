package main

import (
	"os"
	"strings"
	"testing"
)

type ventanaFalsa struct {
	restaurada bool
	enfocada   bool
}

func (v *ventanaFalsa) Restore() { v.restaurada = true }
func (v *ventanaFalsa) Focus()   { v.enfocada = true }

func TestEnfocarVentanaExistente(t *testing.T) {
	falsa := &ventanaFalsa{}
	enfocarVentanaExistente(func() (ventanaEnfocable, bool) { return falsa, true })
	if !falsa.restaurada || !falsa.enfocada {
		t.Fatalf("ventana = {restaurada: %v, enfocada: %v}, want both true", falsa.restaurada, falsa.enfocada)
	}
}

func TestEnfocarVentanaInexistenteNoHaceNada(t *testing.T) {
	enfocarVentanaExistente(func() (ventanaEnfocable, bool) { return nil, false })
	enfocarVentanaExistente(func() (ventanaEnfocable, bool) { return nil, true })
}

func TestIdentidadDeInstanciaUnica(t *testing.T) {
	if appInstanceID == "" {
		t.Error("appInstanceID está vacío")
	}
	if mainWindowName != "main" {
		t.Errorf("mainWindowName = %q, want %q", mainWindowName, "main")
	}
}

func TestMainConfiguraInstanciaUnica(t *testing.T) {
	fuente, err := os.ReadFile("main.go")
	if err != nil {
		t.Fatal(err)
	}
	texto := string(fuente)
	for _, fragmento := range []string{
		"SingleInstance: &application.SingleInstanceOptions{",
		"UniqueID: appInstanceID,",
		"OnSecondInstanceLaunch:",
		"app.Window.GetByName(mainWindowName)",
	} {
		if !strings.Contains(texto, fragmento) {
			t.Errorf("desktop/main.go no contiene %q", fragmento)
		}
	}
}
