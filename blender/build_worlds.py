"""Builds the iTec Labs worlds: GLB models for the landing scene and Cycles stills.

    blender -b -P blender/build_worlds.py -- [--draft] [--gpu] [--only analista,agro,tambo,datalake,flask]

Output goes to public/3d. Requires no external assets: everything is procedural.
"""

import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector, noise

OUT = Path(__file__).resolve().parent.parent / "public" / "3d"
ARGS = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
DRAFT = "--draft" in ARGS
ONLY = ARGS[ARGS.index("--only") + 1].split(",") if "--only" in ARGS else None

RED, GREEN, YELLOW, BLUE = "#c4202b", "#3f8a48", "#f8df4c", "#3b76bb"
UP = Vector((0, 0, 1))


# ---------------------------------------------------------------- helpers


def linear(hex_color):
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]


def rgba(hex_color):
    return (*linear(hex_color), 1)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(7)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    # `--gpu` is optional: on some headless macOS sessions Metal hangs while starting
    if "--gpu" in ARGS:
        preferences = bpy.context.preferences.addons["cycles"].preferences
        preferences.compute_device_type = "METAL"
        preferences.get_devices()
        for device in preferences.devices:
            device.use = True
        scene.cycles.device = "GPU"
    scene.cycles.samples = 24 if DRAFT else 110
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 14
    scene.cycles.transmission_bounces = 14
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"


def material(name, color, rough=0.5, metal=0.0, emission=None, strength=0.0, **inputs):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = rgba(color)
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    if emission:
        shader.inputs["Emission Color"].default_value = rgba(emission)
        shader.inputs["Emission Strength"].default_value = strength
    for key, value in inputs.items():
        shader.inputs[key.replace("_", " ")].default_value = value
    return mat


def glass(name, color="#ffffff", rough=0.0, ior=1.45, film=0.0):
    mat = material(name, color, rough, Transmission_Weight=1.0, IOR=ior)
    if film:
        mat.node_tree.nodes["Principled BSDF"].inputs["Thin Film Thickness"].default_value = film
    return mat


def vertex_colors(mat):
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    attribute = nodes.new("ShaderNodeVertexColor")
    attribute.layer_name = "Color"
    links.new(attribute.outputs["Color"], nodes["Principled BSDF"].inputs["Base Color"])


def obj_from_bmesh(name, bm, *mats, smooth=True):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in mats:
        mesh.materials.append(mat)
    for polygon in mesh.polygons:
        polygon.use_smooth = smooth
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def direction(u, v):
    lon, lat = u * math.tau, (v - 0.5) * math.pi
    return Vector((math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)))


def sphere(name, mat, radius=1.0, columns=96, rows=48, shape=None):
    """UV sphere whose texture coordinates follow `direction`. `shape(dir)` scales the radius."""
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    grid = []
    for j in range(rows + 1):
        line = []
        for i in range(columns + 1):
            d = direction(i / columns, j / rows)
            line.append(bm.verts.new(d * radius * (shape(d) if shape else 1)))
        grid.append(line)
    for j in range(rows):
        for i in range(columns):
            corners = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]
            face = bm.faces.new([grid[b][a] for a, b in corners])
            for loop, (a, b) in zip(face.loops, corners):
                loop[uv].uv = (a / columns, b / rows)
    # The seam and poles are welded by distance; UVs live on loops, so they survive
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    return obj_from_bmesh(name, bm, mat)


def fibonacci(count):
    golden = math.pi * (3 - math.sqrt(5))
    for i in range(count):
        z = 1 - 2 * (i + 0.5) / count
        r = math.sqrt(1 - z * z)
        yield Vector((math.cos(golden * i) * r, math.sin(golden * i) * r, z))


def on_surface(d, radius, spin=0.0, scale=1.0):
    rotation = UP.rotation_difference(d) @ Quaternion(UP, spin)
    return Matrix.Translation(d * radius) @ rotation.to_matrix().to_4x4() @ Matrix.Scale(scale, 4)


def curve_ring(name, radius, thickness, mat, tilt=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=radius, minor_radius=thickness, major_segments=160, minor_segments=8, rotation=tilt
    )
    ring = bpy.context.object
    ring.name = name
    ring.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return ring


def ball(name, location, radius, mat, segments=48):
    bpy.ops.mesh.primitive_uv_sphere_add(
        radius=radius, location=location, segments=segments, ring_count=segments // 2
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return obj


def area_light(location, target, size, power, color):
    data = bpy.data.lights.new("light", "AREA")
    data.size, data.energy, data.color = size, power, linear(color)
    obj = bpy.data.objects.new("light", data)
    obj.location = location
    obj.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(obj)


def backdrop(center, edge, strength=1.0):
    """World: a soft glow behind the subject plus a few stars."""
    world = bpy.data.worlds.new("world")
    bpy.context.scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    background = nodes["Background"]
    window = nodes.new("ShaderNodeTexCoord")
    gradient = nodes.new("ShaderNodeVectorMath")
    gradient.operation = "DISTANCE"
    gradient.inputs[1].default_value = (0.58, 0.5, 0)
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = rgba(center)
    ramp.color_ramp.elements[1].color = rgba(edge)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.interpolation = "EASE"
    links.new(window.outputs["Window"], gradient.inputs[0])
    links.new(gradient.outputs["Value"], ramp.inputs["Fac"])
    links.new(ramp.outputs["Color"], background.inputs["Color"])
    background.inputs["Strength"].default_value = strength


def stars(count, near=9, far=22):
    mat = material("star", "#ffffff", emission="#dcebff", strength=7)
    bm = bmesh.new()
    for _ in range(count):
        d = Vector([random.gauss(0, 1) for _ in range(3)]).normalized()
        place = Matrix.Translation(d * random.uniform(near, far))
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=random.uniform(0.008, 0.03), matrix=place)
    obj_from_bmesh("stars", bm, mat)


def render(name, camera, target, lens=50, size=(1360, 850), fstop=None, transparent=False):
    scene = bpy.context.scene
    data = bpy.data.cameras.new("camera")
    data.lens = lens
    obj = bpy.data.objects.new("camera", data)
    obj.location = camera
    obj.rotation_euler = (Vector(target) - Vector(camera)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(obj)
    scene.camera = obj
    if fstop:
        data.dof.use_dof = True
        data.dof.focus_distance = (Vector(target) - Vector(camera)).length - 1
        data.dof.aperture_fstop = fstop
    scale = 0.5 if DRAFT else 1
    scene.render.resolution_x, scene.render.resolution_y = [int(v * scale) for v in size]
    scene.render.film_transparent = transparent
    scene.cycles.film_transparent_glass = transparent
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.render.image_settings.quality = 86
    scene.render.filepath = str(OUT / f"{name}.webp")
    bpy.ops.render.render(write_still=True)


def export(name, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / f"{name}.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_extras=True,
        export_image_format="JPEG",
        export_image_quality=82,
        export_meshopt_compression_enable=True,
    )


# ---------------------------------------------------------------- worlds


def tube(bm, start, end, radius, index, sides=6):
    span = end - start
    rotation = UP.rotation_difference(span.normalized()).to_matrix().to_4x4()
    verts = bmesh.ops.create_cone(
        bm, cap_ends=False, segments=sides, radius1=radius, radius2=radius, depth=span.length,
        matrix=Matrix.Translation((start + end) / 2) @ rotation,
    )["verts"]
    for face in {f for v in verts for f in v.link_faces}:
        face.material_index = index


def neuron(bm, place, radius, index, detail=2):
    matrix = Matrix.Translation(place)
    verts = bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=radius, matrix=matrix)["verts"]
    for face in {f for v in verts for f in v.link_faces}:
        face.material_index = index


def nearest(place, others, count):
    ranked = sorted(range(len(others)), key=lambda i: (others[i] - place).length)
    return [i for i in ranked if (others[i] - place).length > 1e-6][:count]


def build_analista():
    """A neural network in concentric layers, wired from the core to the surface.

    The object carries a `paths` property: core-to-surface routes (4 points each, in
    thousandths, glTF axes) that the landing uses to send pulses along the links.
    """
    # Material names matter: cosmos-scene.ts sets the brightness of links and nodes by prefix
    links = (("inner", "#ffd257"), ("outer", "#4fa3dc"), ("surface", "#3d86bd"), ("hot", "#e8f5ff"))
    nodes = (("yellow", "#ffd34d", 40), ("sky", "#8fd3ff", 34), ("white", "#ffffff", 20), ("red", "#ff5a4d", 6))
    dark = "#0a1420"
    mats = [material(f"link-{n}", dark, emission=c, strength=1.5) for n, c in links]
    mats += [material(f"node-{n}", dark, emission=c, strength=2.2) for n, c, _ in nodes]
    hot, first_node = 3, len(links)
    weights = [weight for *_, weight in nodes]

    core = Vector()
    shells = [
        [d * 0.36 for d in fibonacci(14)],
        [d * 0.72 for d in fibonacci(42)],
        [d * (1.08 + random.uniform(-0.04, 0.04)) for d in fibonacci(104)],
    ]
    bm = bmesh.new()
    neuron(bm, core, 0.1, first_node + 2, 3)
    for place in shells[0]:
        tube(bm, core, place, 0.008, 0)
    parents = []
    for level, (inner, outer) in enumerate(zip(shells, shells[1:])):
        chosen = []
        for place in outer:
            closest = nearest(place, inner, 2)
            chosen.append(closest[0])
            for i in closest:
                bright = random.random() < 0.16
                tube(bm, inner[i], place, 0.008 if bright else 0.0058, hot if bright else level)
        parents.append(chosen)
    pairs = {tuple(sorted((i, j))) for i, p in enumerate(shells[2]) for j in nearest(p, shells[2], 4)}
    for i, j in sorted(pairs):
        tube(bm, shells[2][i], shells[2][j], 0.005, 2)
    for shell, radius in zip(shells, (0.045, 0.042, 0.036)):
        for place in shell:
            kind = random.choices(range(len(nodes)), weights)[0]
            neuron(bm, place, radius * random.uniform(0.75, 1.35), first_node + kind)
    network = obj_from_bmesh("network", bm, *mats)

    paths = []
    for i, tip in enumerate(shells[2]):
        middle = parents[1][i]
        for point in (core, shells[0][parents[0][middle]], shells[1][middle], tip):
            paths += [round(v * 1000) for v in (point.x, point.z, -point.y)]
    network["paths"] = paths
    return [network]


def still_analista():
    backdrop("#2c6d97", "#1b3a56", 1.0)
    stars(260)
    orbit = material("orbit", "#d9efff", emission="#9fd8ff", strength=1.4)
    curve_ring("ring", 1.72, 0.0045, orbit, (1.25, 0.25, 0))
    curve_ring("ring-2", 1.98, 0.003, orbit, (1.4, -0.2, 0))
    tilt = Matrix.Rotation(0.25, 4, "Y") @ Matrix.Rotation(1.25, 4, "X")
    for i, color in enumerate(("#ffffff", GREEN, YELLOW, BLUE, "#ffffff")):
        a = 2.4 + i * 0.52
        place = tilt @ Vector((math.cos(a) * 1.72, math.sin(a) * 1.72, 0))
        ball("node", place, 0.055 if i % 4 else 0.035, material("node", color, 0.25, Coat_Weight=1.0))
    area_light((-4, -3, 4), (0, 0, 0), 3, 420, "#9fc6ff")
    area_light((4.5, 1, 1.5), (0, 0, 0), 2.5, 400, "#ffe2a8")
    render("analista", (0.6, -6.5, 2.0), (0, 0, 0), 55, fstop=4.0)


def field_texture():
    """Equirectangular map of farm lots: Voronoi lots, crop rows, tracks and a few pivots."""
    width, height = 2048, 1024
    u, v = np.meshgrid((np.arange(width) + 0.5) / width, (np.arange(height) + 0.5) / height)
    lon, lat = u * math.tau, (v - 0.5) * math.pi
    points = np.stack([np.cos(lat) * np.cos(lon), np.cos(lat) * np.sin(lon), np.sin(lat)], -1)
    rng = np.random.default_rng(11)
    seeds = np.array([list(d) for d in fibonacci(58)]) + rng.normal(0, 0.09, (58, 3))
    seeds /= np.linalg.norm(seeds, axis=1, keepdims=True)
    dots = points @ seeds.T
    order = np.argsort(-dots, axis=-1)[..., :2]
    first = np.take_along_axis(dots, order[..., :1], -1)[..., 0]
    second = np.take_along_axis(dots, order[..., 1:], -1)[..., 0]
    lot = order[..., 0]
    palette = [np.array(linear(c)) for c in ("#3f8a48", "#5da04a", "#2f6e3c", "#8bb04a", "#d9b94e", "#7d5a3a", "#4d9455")]
    kinds = rng.integers(0, len(palette), len(seeds))
    color = np.array(palette)[kinds][lot]
    axis = rng.normal(0, 1, (len(seeds), 3))
    axis -= (axis * seeds).sum(1, keepdims=True) * seeds
    axis /= np.linalg.norm(axis, axis=1, keepdims=True)
    along = (points * axis[lot]).sum(-1)
    rows = 0.5 + 0.5 * np.sin(along * 210)
    color = color * (0.72 + 0.42 * rows)[..., None]
    pivot = (kinds[lot] == 3) & (first > math.cos(0.15))
    color[pivot] = np.array(linear("#a9d86a")) * (0.7 + 0.4 * rows[pivot])[..., None]
    track = np.clip((first - second) / 0.0042, 0, 1)[..., None]
    color = np.array(linear("#e6d3a0")) * (1 - track) + color * track
    srgb = np.where(color <= 0.0031308, color * 12.92, 1.055 * np.clip(color, 0, 1) ** (1 / 2.4) - 0.055)
    pixels = np.ones((height, width, 4), np.float32)
    pixels[..., :3] = np.clip(srgb, 0, 1)
    image = bpy.data.images.new("fields", width, height)
    image.pixels.foreach_set(pixels.ravel())
    image.pack()
    return image, seeds, kinds


def build_agro():
    """A small planet of farm lots with crops, trees and silos."""
    image, seeds, kinds = field_texture()
    soil = material("fields", "#ffffff", 0.85)
    node = soil.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    soil.node_tree.links.new(node.outputs["Color"], soil.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    ground = sphere("fields", soil, 1.0, 96, 48)

    leaf = material("leaf", "#4f9d4c", 0.6)
    wheat = material("wheat", "#e9c451", 0.6)
    tree = material("tree", "#2c6b3a", 0.7)
    trunk = material("trunk", "#6b4a30", 0.9)
    crops = bmesh.new()

    def cone(matrix, radius, tip, depth, index, sides=5):
        verts = bmesh.ops.create_cone(
            crops, cap_ends=True, segments=sides, radius1=radius, radius2=tip, depth=depth,
            matrix=matrix @ Matrix.Translation((0, 0, depth / 2)),
        )["verts"]
        for face in {f for v in verts for f in v.link_faces}:
            face.material_index = index

    seed_vectors = [Vector(s) for s in seeds]
    for d in fibonacci(2600):
        ranked = sorted(range(len(seeds)), key=lambda k: -d.dot(seed_vectors[k]))[:2]
        if d.dot(seed_vectors[ranked[0]]) - d.dot(seed_vectors[ranked[1]]) < 0.02:
            continue
        kind = kinds[ranked[0]]
        if kind in (0, 1, 6):
            cone(on_surface(d, 0.998, random.random() * 3), 0.013, 0.002, random.uniform(0.03, 0.05), 0)
        elif kind == 4:
            cone(on_surface(d, 0.998, random.random() * 3), 0.006, 0.011, random.uniform(0.045, 0.07), 1)
        elif kind == 2 and random.random() < 0.42:
            base, size = on_surface(d, 0.998, random.random() * 3), random.uniform(0.8, 1.5)
            cone(base, 0.007 * size, 0.006 * size, 0.04 * size, 3)
            cone(base @ Matrix.Translation((0, 0, 0.03 * size)), 0.034 * size, 0.018 * size, 0.045 * size, 2, 7)
            cone(base @ Matrix.Translation((0, 0, 0.065 * size)), 0.028 * size, 0.0, 0.06 * size, 2, 7)
    crop_obj = obj_from_bmesh("crops", crops, leaf, wheat, tree, trunk, smooth=False)

    steel = material("silo", "#dfe6ec", 0.3, 0.75)
    roof = material("roof", "#c4202b", 0.5)
    farm = bmesh.new()
    spot = Vector((0.18, -0.78, 0.6)).normalized()
    side = spot.cross(UP).normalized()
    for k, height in ((-1, 0.17), (0, 0.23), (1, 0.19)):
        base = on_surface((spot + side * k * 0.115).normalized(), 0.99)
        for r1, r2, depth, z, index in ((0.05, 0.05, height, 0, 0), (0.055, 0.0, 0.05, height, 1)):
            verts = bmesh.ops.create_cone(
                farm, cap_ends=True, segments=24, radius1=r1, radius2=r2, depth=depth,
                matrix=base @ Matrix.Translation((0, 0, z + depth / 2)),
            )["verts"]
            for face in {f for v in verts for f in v.link_faces}:
                face.material_index = index
    silos = obj_from_bmesh("silos", farm, steel, roof, smooth=False)
    return [ground, crop_obj, silos]


def still_agro():
    backdrop("#2f8068", "#1b3a56", 1.0)
    stars(220)
    line = material("scan", "#d7ffe0", emission="#9dffb8", strength=2.2)
    curve_ring("satellite-orbit", 1.5, 0.004, line, (0.5, 0.95, 0))
    body = material("satellite", "#eef3f7", 0.3, 0.6)
    panel = material("panel", BLUE, 0.2, 0.3, Coat_Weight=1.0)
    at = Matrix.Translation((1.12, -0.9, 0.62)) @ Matrix.Rotation(0.6, 4, "Z") @ Matrix.Rotation(0.4, 4, "X")
    for size, x, mat in (((0.11, 0.11, 0.14), 0, body), ((0.24, 0.012, 0.11), 0.2, panel), ((0.24, 0.012, 0.11), -0.2, panel)):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1, matrix=at @ Matrix.Translation((x, 0, 0)) @ Matrix.Diagonal((*size, 1)))
        obj_from_bmesh("satellite", bm, mat, smooth=False)
    area_light((-3.5, -4, 4.5), (0, 0, 0), 2.5, 620, "#fff0d0")
    area_light((4.5, 1.5, 0.5), (0, 0, 0), 2.5, 500, "#7dffc0")
    area_light((-3, 2, -3), (0, 0, 0), 3, 200, "#6fa8ff")
    render("agro", (0.4, -6.1, 2.4), (0.05, 0, 0.03), 55, fstop=2.0)


def build_cow(top):
    """Low, friendly Holstein from blended volumes. Stands on +Z at height `top`."""
    meta = bpy.data.metaballs.new("cow")
    meta.resolution = 0.02
    meta.threshold = 0.35
    shell = bpy.data.objects.new("cow", meta)
    bpy.context.collection.objects.link(shell)

    def blob(x, y, z, r, sx=1.0, sy=1.0, sz=1.0):
        element = meta.elements.new(type="ELLIPSOID")
        element.co, element.radius = (x, y, z), r
        element.size_x, element.size_y, element.size_z = sx, sy, sz

    blob(0.0, 0, 0.62, 0.52, 1.25, 0.72, 0.68)
    blob(-0.36, 0, 0.64, 0.40, 0.9, 0.8, 0.85)
    blob(0.36, 0, 0.66, 0.38, 0.9, 0.78, 0.85)
    blob(0.60, 0, 0.84, 0.27, 0.9, 0.75, 1.0)
    blob(0.80, 0, 1.00, 0.26, 0.95, 0.8, 0.85)
    blob(0.98, 0, 0.92, 0.19, 1.0, 0.85, 0.75)
    for x in (-0.44, 0.40):
        for y in (-0.19, 0.19):
            for step in range(11):
                blob(x, y, 0.03 + step * 0.04, 0.115)
    bpy.context.view_layer.objects.active = shell
    bpy.ops.object.select_all(action="DESELECT")
    shell.select_set(True)
    bpy.ops.object.convert(target="MESH")
    body = bpy.context.object
    hide = material("hide", "#ffffff", 0.55)
    vertex_colors(hide)
    body.data.materials.clear()
    body.data.materials.append(hide)
    layer = body.data.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    white, black, pink = linear("#f7f4ec"), linear("#23242b"), linear("#e8a9a0")
    for i, vertex in enumerate(body.data.vertices):
        p = vertex.co
        patch = min(1, max(0, (noise.noise(p * 2.6 + Vector((1.7, 4.2, 0.6))) - 0.05) / 0.05)) if p.z > 0.3 else 0
        color = [w + (b - w) * patch for w, b in zip(white, black)]
        if p.x > 1.03:
            color = pink
        elif p.z < 0.02:
            color = black
        layer.data[i].color = (*color, 1)
    for polygon in body.data.polygons:
        polygon.use_smooth = True
    relax = body.modifiers.new("relax", "SMOOTH")
    relax.factor, relax.iterations = 0.5, 6

    skin = material("skin", "#e8a9a0", 0.5)
    dark = material("dark", "#1b1c22", 0.2, Coat_Weight=1.0)
    horn = material("horn", "#efe3c4", 0.5)
    parts = [body, ball("udder", (-0.26, 0, 0.32), 0.13, skin, 20)]
    for y in (-1, 1):
        parts.append(ball("eye", (0.90, y * 0.135, 1.06), 0.03, dark, 12))
        parts.append(ball("nostril", (1.125, y * 0.05, 0.94), 0.014, dark, 8))
        ear = ball("ear", (0.72, y * 0.24, 1.06), 0.09, dark, 16)
        ear.scale = (0.5, 1.15, 0.3)
        parts.append(ear)
        bpy.ops.mesh.primitive_cone_add(radius1=0.035, depth=0.14, location=(0.76, y * 0.12, 1.22), vertices=12)
        parts.append(bpy.context.object)
        parts[-1].data.materials.append(horn)
        parts[-1].rotation_euler = (-y * 0.45, 0, 0)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.016, depth=0.42, location=(-0.70, 0, 0.55), vertices=10, rotation=(0, 0.16, 0))
    parts.append(bpy.context.object)
    parts[-1].data.materials.append(hide)
    parts.append(ball("tail", (-0.735, 0, 0.33), 0.045, dark, 12))

    place = Matrix.Translation((0, 0, top)) @ Matrix.Rotation(-0.5, 4, "Z") @ Matrix.Scale(0.62, 4)
    bpy.context.view_layer.update()
    for part in parts:
        part.matrix_world = place @ part.matrix_world
    return parts


def build_tambo():
    """A golden planet under a coat of milk, with a cow on top."""
    gold = material("gold", "#f2cf3e", 0.42, Coat_Weight=0.5)
    milk = material("milk", "#fffdf5", 0.16, Coat_Weight=1.0)

    def drip(d):
        lon = math.atan2(d.y, d.x)
        edge = 0.16 - 0.3 * max(0, noise.noise(Vector((math.cos(lon) * 2.6, math.sin(lon) * 2.6, 2)))) * 2.4
        edge += 0.07 * math.sin(lon * 5 + 1)
        depth = (d.z - edge) / 0.09
        cover = max(0.0, min(1.0, depth))
        # Thicker lip at the lower edge, like a real drip
        return 0.97 + 0.075 * math.sqrt(cover) + 0.018 * math.exp(-((depth - 0.9) ** 2) * 1.6)

    planet = sphere("planet", gold, 1.0, 96, 48)
    coat = sphere("milk", milk, 1.0, 400, 220, drip)
    for vert in coat.data.vertices:
        if vert.co.length < 0.985:
            vert.co = vert.co.normalized() * 0.95
    relax = coat.modifiers.new("relax", "SMOOTH")
    relax.factor, relax.iterations = 0.5, 14
    lighten = coat.modifiers.new("lighten", "DECIMATE")
    lighten.ratio = 0.22
    return [planet, coat, *build_cow(1.035)]


def still_tambo():
    backdrop("#b08a3a", "#27405a", 1.0)
    stars(200)
    milk = material("milk-drop", "#fffdf5", 0.12, Coat_Weight=1.0)
    gold = material("gold-drop", "#f2cf3e", 0.3, Coat_Weight=1.0)
    for x, y, z, r, mat in (
        (-1.5, -0.5, 0.62, 0.15, milk), (-1.75, 0.2, 0.2, 0.07, gold), (1.55, -0.3, 0.1, 0.19, gold),
        (1.42, -0.7, 0.72, 0.09, milk), (-1.3, -0.9, -0.42, 0.06, milk), (1.95, 0.4, 0.95, 0.06, milk),
    ):
        ball("drop", (x, y, z), r, mat)
    ring = material("milk-ring", "#fff6d8", emission="#ffe9a0", strength=1.2)
    curve_ring("ring", 1.62, 0.004, ring, (1.35, 0.3, 0))
    area_light((-3.5, -4, 4.5), (0, 0, 0.3), 2.5, 520, "#fff4dc")
    area_light((4.5, 1.5, 1.5), (0, 0, 0.3), 2, 520, "#ffc45e")
    area_light((-4, 2, -2), (0, 0, 0), 3, 240, "#6fa8ff")
    render("tambo", (0.2, -7.6, 1.9), (0.02, 0, 0.44), 55, fstop=2.0)


def still_datalake():
    """Loose spreadsheets fall into a glass lake and settle below as ordered cubes."""
    backdrop("#3a86c4", "#1b3a56", 1.0)
    stars(220)
    shell = ball("shell", (0, 0, 0), 1.3, glass("shell", film=420), 128)
    inner = shell.modifiers.new("shell", "SOLIDIFY")
    inner.thickness = 0.02

    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=160, v_segments=100, radius=1.262)
    level = -0.05
    for vert in bm.verts:
        if vert.co.z > level:
            r = Vector((vert.co.x, vert.co.y)).length
            limit = math.sqrt(1.262**2 - level**2)
            # Rings spreading from where the sheets land
            wave = 0.03 * math.sin(r * 17 - 1) * math.exp(-r * 1.5) + 0.012 * math.sin(vert.co.x * 6 + vert.co.y * 4)
            vert.co.z = level + wave * (1 - (r / limit) ** 4)
    obj_from_bmesh("water", bm, glass("water", "#8cc8ff", 0.0, 1.33))

    paper = material("paper", "#f4f8fc", 0.6, emission="#dcecff", strength=0.25)
    ink = material("ink", BLUE, 0.5)
    marks = [material("mark", c, 0.4) for c in (RED, GREEN, YELLOW, BLUE)]

    def sheet(place, seed):
        rng = random.Random(seed)
        bm = bmesh.new()

        def box(x, y, z, sx, sy, sz, index):
            verts = bmesh.ops.create_cube(
                bm, size=1, matrix=place @ Matrix.Translation((x, y, z)) @ Matrix.Diagonal((sx, sy, sz, 1))
            )["verts"]
            for face in {f for v in verts for f in v.link_faces}:
                face.material_index = index

        box(0, 0, 0, 0.36, 0.46, 0.006, 0)
        for side in (-1, 1):
            box(0, 0.19, side * 0.005, 0.31, 0.04, 0.004, 1)
            for row in range(6):
                for column in range(3):
                    if rng.random() < 0.78:
                        index = 1 if rng.random() < 0.6 else rng.randint(2, 5)
                        box(-0.105 + column * 0.105, 0.125 - row * 0.055, side * 0.005, rng.uniform(0.04, 0.085), 0.018, 0.004, index)
        obj_from_bmesh("sheet", bm, paper, ink, *marks, smooth=False)

    for i, (x, y, z, a, b, c) in enumerate((
        (-0.42, -0.1, 0.72, 1.1, 0.3, 0.5), (0.18, 0.1, 0.92, 0.9, -0.5, -0.3), (0.52, -0.2, 0.46, 1.3, 0.5, -0.6),
        (-0.08, -0.35, 0.36, 1.0, -0.2, 0.2), (-0.62, 0.2, 0.28, 1.4, 0.8, 0.9),
    )):
        place = Matrix.Translation((x, y, z))
        for angle, axis in ((c, "Z"), (a, "X"), (b, "Y")):
            place = place @ Matrix.Rotation(angle, 4, axis)
        sheet(place, i)

    cubes = [material("cube", c, 0.3, emission=c, strength=0.7, Coat_Weight=1.0) for c in (BLUE, "#8fc4ff", "#ffffff", RED, GREEN, YELLOW)]
    for i in range(-3, 4):
        for j in range(-2, 3):
            for k in range(3):
                if (i * 0.2) ** 2 + (j * 0.2) ** 2 + (0.4 + k * 0.2) ** 2 > 1.08:
                    continue
                pick = random.random()
                mat = cubes[0 if pick < 0.42 else 1 if pick < 0.68 else 2 if pick < 0.8 else random.randint(3, 5)]
                bm = bmesh.new()
                bmesh.ops.create_cube(bm, size=0.13)
                bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.014, segments=3, affect="EDGES")
                cube = obj_from_bmesh("cube", bm, mat)
                cube.location = (i * 0.2, j * 0.2, -0.4 - k * 0.2)
    area_light((-4, -4, 3), (0, 0, 0), 2, 360, "#e6f2ff")
    area_light((4.5, 1, 0), (0, 0, 0), 2, 420, "#58a6ff")
    area_light((0, 3.5, -2.5), (0, 0, 0), 3, 300, "#7fd0ff")
    render("datalake", (0.3, -7.3, 1.3), (0.02, 0, 0), 55, fstop=2.8)


def still_flask():
    """The logo's flask: red liquid and the three balls."""
    backdrop("#dfe9f5", "#5d7f9e", 0.55)
    bm = bmesh.new()
    profile = [(0.0, -1.0), (0.45, -0.95)]
    profile += [(math.sin(a), -math.cos(a)) for a in np.linspace(0.62, 2.72, 30)]
    profile += [(0.40, 1.02), (0.385, 1.25), (0.385, 1.55), (0.42, 1.6), (0.47, 1.62)]
    line = [bm.verts.new((x, 0, z)) for x, z in profile]
    edges = [bm.edges.new(pair) for pair in zip(line, line[1:])]
    bmesh.ops.spin(bm, geom=line + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=128)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    vessel = obj_from_bmesh("vessel", bm, glass("vessel", film=380))
    solid = vessel.modifiers.new("wall", "SOLIDIFY")
    solid.thickness = 0.035
    solid.offset = -1

    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=128, v_segments=80, radius=0.955)
    for vert in bm.verts:
        if vert.co.z < -0.94:
            vert.co.z = -0.94
        if vert.co.z > -0.08:
            vert.co.z = -0.08 + 0.03 * math.sin(vert.co.x * 5) + 0.015 * math.sin(vert.co.y * 7)
    obj_from_bmesh("liquid", bm, material("liquid", "#e8323c", 0.05, emission=RED, strength=0.25, Transmission_Weight=0.6, IOR=1.33, Coat_Weight=1.0))
    for x, y, z, r, color in ((-0.36, -0.1, 0.3, 0.235, GREEN), (0.24, 0.05, 0.52, 0.21, YELLOW), (0.14, -0.35, 0.08, 0.2, BLUE), (0.05, 0, 1.2, 0.13, "#ffffff"), (0.3, -0.1, 1.95, 0.1, YELLOW), (-0.1, 0, 2.2, 0.07, GREEN)):
        ball("ball", (x, y, z), r, material("ball", color, 0.22, Coat_Weight=1.0), 64)
    area_light((-3.5, -3, 4), (0, 0, 0.3), 2.5, 380, "#ffffff")
    area_light((4, 1, 1), (0, 0, 0.3), 2, 420, "#7fb8ff")
    area_light((-3, 3, 0), (0, 0, 0), 2, 260, "#ff7a6a")
    render("flask", (0, -7.4, 1.25), (0, 0, 0.56), 62, size=(1200, 1400), transparent=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = {
        "analista": (build_analista, still_analista),
        "agro": (build_agro, still_agro),
        "tambo": (build_tambo, still_tambo),
        "datalake": (None, still_datalake),
        "flask": (None, still_flask),
    }
    for name, (build, still) in jobs.items():
        if ONLY and name not in ONLY:
            continue
        reset()
        if build:
            export(name, build())
        still()


main()
