import {Component, MeshComponent, Property} from '@wonderlandengine/api';
import {CursorTarget} from '@wonderlandengine/components';

export class ButtonNew extends Component {
    static TypeName = 'buttonnew';

    static Properties = {
        buttonMeshObject: Property.object(),  // The mesh of the button itself
        sphereObject: Property.object(),      // The sphere to recolor
    };

    start() {
        // Get the button mesh
        this.mesh = this.buttonMeshObject.getComponent(MeshComponent);

        // Add CursorTarget if not present (so we can click)
        this.target =
            this.object.getComponent(CursorTarget) ||
            this.object.addComponent(CursorTarget);

        // Listen for clicks
        this.target.onClick.add(this.onClick);
    }

    onClick = () => {
        if (this.sphereObject) {
            const sphereMesh = this.sphereObject.getComponent(MeshComponent);
            if (sphereMesh) {
                // Set to pink: RGB(1, 0.4, 0.7, 1)
                sphereMesh.material.baseColorFactor = [1.0, 0.4, 0.7, 1.0];
                console.log("Sphere turned pink!");
            }
        }
    };
}
