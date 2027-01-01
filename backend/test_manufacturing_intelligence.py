from app.ai.schemas import ManufacturingRequirements
from app.ai.manufacturing_intelligence import (
    infer_machine_categories
)


print("\n========== VEXORA MANUFACTURING INTELLIGENCE ==========\n")


# TEST 1: CNC machining
cnc_order = ManufacturingRequirements(
    material="Aluminium",
    manufacturing_process="CNC machining",
    quantity=5000
)

cnc_result = infer_machine_categories(cnc_order)

assert cnc_result.confirmed_process == "CNC machining"
assert len(cnc_result.machine_categories) == 2
assert cnc_result.needs_clarification is False

print("TEST 1: CNC machining")
for machine in cnc_result.machine_categories:
    print("-", machine.category)


# TEST 2: Aluminium extrusion
extrusion_order = ManufacturingRequirements(
    material="Aluminium",
    manufacturing_process="extrusion",
    quantity=5000
)

extrusion_result = infer_machine_categories(extrusion_order)

assert extrusion_result.confirmed_process == "Aluminium extrusion"
assert len(extrusion_result.machine_categories) == 2

print("\nTEST 2: Aluminium extrusion")
for machine in extrusion_result.machine_categories:
    print("-", machine.category)


# TEST 3: Missing process
incomplete_order = ManufacturingRequirements(
    material="Aluminium",
    quantity=5000,
    industry="Automotive"
)

incomplete_result = infer_machine_categories(incomplete_order)

assert incomplete_result.needs_clarification is True
assert len(incomplete_result.machine_categories) == 0

print("\nTEST 3: Missing manufacturing process")
print("Clarification required:", incomplete_result.needs_clarification)
for question in incomplete_result.clarification_questions:
    print("-", question)


# TEST 4: Unsupported process
unknown_order = ManufacturingRequirements(
    material="Aluminium",
    manufacturing_process="Unknown specialised process"
)

unknown_result = infer_machine_categories(unknown_order)

assert unknown_result.needs_clarification is True
assert len(unknown_result.machine_categories) == 0

print("\nTEST 4: Unsupported process")
print("Clarification required:", unknown_result.needs_clarification)


print("\nALL MANUFACTURING INTELLIGENCE TESTS PASSED!")
