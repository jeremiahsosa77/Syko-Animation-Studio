"""Local still feasibility only. Run from this project with .blender/python.exe."""

import bpy, json, sys, time, math
from pathlib import Path
from mathutils import Matrix, Vector

cache = Path(".cache/bench").resolve()
out = Path("exports/fidelity").resolve()
engine = sys.argv[1]
for name in sys.argv[2:]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    info = json.loads((cache / (name + ".json")).read_text())
    t = time.perf_counter()
    bpy.ops.import_scene.gltf(filepath=str(cache / (name + ".glb")))
    load = time.perf_counter() - t
    s = bpy.context.scene
    s.render.resolution_x = 720
    s.render.resolution_y = 1080
    s.render.resolution_percentage = 100
    s.render.engine = {"Cycles": "CYCLES", "Eevee": "BLENDER_EEVEE_NEXT"}[engine]
    device = "Default"
    if engine == "Cycles":
        p = bpy.context.preferences.addons["cycles"].preferences
        p.compute_device_type = "OPTIX"
        p.get_devices()
        device = []
        for d in p.devices:
            d.use = d.type == "OPTIX" and "4070" in d.name
            if d.use:
                device.append(d.name)
        assert device
        s.cycles.device = "GPU"
        s.cycles.samples = 16
        s.cycles.use_denoising = True
    else:
        s.eevee.taa_render_samples = 16
    cam = bpy.data.cameras.new("Study")
    s.camera = bpy.data.objects.new("Study", cam)
    s.collection.objects.link(s.camera)
    cam.sensor_fit = "VERTICAL"
    cam.sensor_height = 32
    cam.lens = 16 / math.tan(math.radians(info["fov"] / 2))
    s.camera.matrix_world = (
        Matrix.Rotation(math.pi / 2, 4, "X")
        @ Matrix([info["camera"][i : i + 4] for i in range(0, 16, 4)]).transposed()
    )
    s.world = bpy.data.worlds.new("Sky")
    s.world.color = (0.16, 0.206, 0.26)
    for (x, y, z), c, power in info["lights"]:
        l = bpy.data.lights.new("Softbox", "SUN")
        l.color = c
        l.energy = power * 1.35
        l.angle = 0.19
        ob = bpy.data.objects.new("Softbox", l)
        s.collection.objects.link(ob)
        ob.rotation_euler = (-Vector((x, -z, y))).to_track_quat("-Z", "Y").to_euler()
    s.render.film_transparent = True
    s.render.filepath = str(out / (name + engine + ".png"))
    t = time.perf_counter()
    bpy.ops.render.render(write_still=True)
    result = dict(
        engine=engine,
        version=bpy.app.version_string,
        device=device,
        load=round(load, 3),
        seconds=round(time.perf_counter() - t, 3),
    )
    print(result, flush=True)
    (cache / (name + engine + ".json")).write_text(json.dumps(result))
