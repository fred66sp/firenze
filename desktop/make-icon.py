#!/usr/bin/env python3
"""Deriva el ICO de Windows del PNG de Firenze con Cairo local."""

import ctypes
import ctypes.util
import struct
import sys
import tempfile
from pathlib import Path

SIZES = (16, 24, 32, 48, 64, 128, 256)
SOURCE_SIZE = 512
CAIRO_FORMAT_ARGB32 = 0
CAIRO_STATUS_SUCCESS = 0


def load_library(name):
    path = ctypes.util.find_library(name)
    if not path:
        raise RuntimeError(f"no se encontró la biblioteca local {name}")
    return ctypes.CDLL(path)


def bind_cairo():
    cairo = load_library("cairo")

    cairo.cairo_image_surface_create.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_int]
    cairo.cairo_image_surface_create.restype = ctypes.c_void_p
    cairo.cairo_image_surface_create_from_png.argtypes = [ctypes.c_char_p]
    cairo.cairo_image_surface_create_from_png.restype = ctypes.c_void_p
    cairo.cairo_image_surface_get_width.argtypes = [ctypes.c_void_p]
    cairo.cairo_image_surface_get_width.restype = ctypes.c_int
    cairo.cairo_image_surface_get_height.argtypes = [ctypes.c_void_p]
    cairo.cairo_image_surface_get_height.restype = ctypes.c_int
    cairo.cairo_surface_status.argtypes = [ctypes.c_void_p]
    cairo.cairo_surface_status.restype = ctypes.c_int
    cairo.cairo_create.argtypes = [ctypes.c_void_p]
    cairo.cairo_create.restype = ctypes.c_void_p
    cairo.cairo_scale.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
    cairo.cairo_set_source_surface.argtypes = [
        ctypes.c_void_p,
        ctypes.c_void_p,
        ctypes.c_double,
        ctypes.c_double,
    ]
    cairo.cairo_paint.argtypes = [ctypes.c_void_p]
    cairo.cairo_destroy.argtypes = [ctypes.c_void_p]
    cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]
    cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
    cairo.cairo_surface_write_to_png.restype = ctypes.c_int

    return cairo


def render_ico(png_path, ico_path):
    cairo = bind_cairo()
    source = cairo.cairo_image_surface_create_from_png(str(png_path).encode())
    if not source:
        raise RuntimeError(f"no se pudo abrir {png_path}")

    images = []
    try:
        status = cairo.cairo_surface_status(source)
        if status != CAIRO_STATUS_SUCCESS:
            raise RuntimeError(f"PNG inválido {png_path} (estado {status})")
        width = cairo.cairo_image_surface_get_width(source)
        height = cairo.cairo_image_surface_get_height(source)
        if (width, height) != (SOURCE_SIZE, SOURCE_SIZE):
            raise RuntimeError(
                f"se esperaba un PNG de {SOURCE_SIZE}×{SOURCE_SIZE} px y mide {width}×{height}"
            )

        with tempfile.TemporaryDirectory(prefix="firenze-icon-") as tmp:
            for size in SIZES:
                surface = cairo.cairo_image_surface_create(CAIRO_FORMAT_ARGB32, size, size)
                if not surface:
                    raise RuntimeError(f"no se pudo crear la superficie de {size} px")
                cr = cairo.cairo_create(surface)
                if not cr:
                    cairo.cairo_surface_destroy(surface)
                    raise RuntimeError(f"no se pudo crear el contexto de {size} px")
                cairo.cairo_scale(cr, size / width, size / height)
                cairo.cairo_set_source_surface(cr, source, 0.0, 0.0)
                cairo.cairo_paint(cr)
                cairo.cairo_destroy(cr)

                png_path = Path(tmp) / f"{size}.png"
                status = cairo.cairo_surface_write_to_png(surface, str(png_path).encode())
                cairo.cairo_surface_destroy(surface)
                if status != CAIRO_STATUS_SUCCESS:
                    raise RuntimeError(f"no se pudo escribir el PNG de {size} px (estado {status})")
                images.append((size, png_path.read_bytes()))
    finally:
        cairo.cairo_surface_destroy(source)

    header = bytearray(struct.pack("<HHH", 0, 1, len(images)))
    offset = 6 + 16 * len(images)
    for size, png in images:
        dimension = 0 if size >= 256 else size
        header += struct.pack("<BBBBHHII", dimension, dimension, 0, 0, 1, 32, len(png), offset)
        offset += len(png)
    for _, png in images:
        header += png
    ico_path.parent.mkdir(parents=True, exist_ok=True)
    ico_path.write_bytes(header)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Uso: python3 desktop/make-icon.py <favicon.png> <salida.ico>", file=sys.stderr)
        sys.exit(2)
    source = Path(sys.argv[1])
    if not source.is_file():
        print(f"No existe el PNG de origen: {source}", file=sys.stderr)
        sys.exit(1)
    try:
        render_ico(source, Path(sys.argv[2]))
    except RuntimeError as exc:
        print(f"Error al derivar el icono: {exc}", file=sys.stderr)
        sys.exit(1)
