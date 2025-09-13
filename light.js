import {Component, Property} from '@wonderlandengine/api';
import {CursorTarget} from '@wonderlandengine/components';

export class LightToggle extends Component {
    static TypeName = 'light-toggle';
    static Properties = {
        buttonMeshObject: Property.object(),  // Button mesh
        lightObject: Property.object(),       // The light we want to toggle
    };

    start() {
        this.target =
            this.object.getComponent(CursorTarget) ||
            this.object.addComponent(CursorTarget);

        // Find the Light component on the linked object
        this.light = this.lightObject.getComponent('light');
        this.light.enabled = true; // start ON
    }

    onActivate() {
        this.target.onClick.add(this.toggleLight);
    }

    onDeactivate() {
        this.target.onClick.remove(this.toggleLight);
    }

    toggleLight = () => {
        if (this.light) {
            this.light.enabled = !this.light.enabled;
            console.log("Light is now:", this.light.enabled ? "ON" : "OFF");
        }
    };
}
