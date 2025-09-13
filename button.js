import { Component, InputComponent, MeshComponent, Property } from '@wonderlandengine/api';
import { CursorTarget } from '@wonderlandengine/components';
import { AudioSource } from '@wonderlandengine/spatial-audio';

export class ButtonComponent extends Component {
    static TypeName = 'button';
    static Properties = {
        buttonMeshObject: Property.object(), // For button press animation
        hoverMaterial: Property.material(),
        heart: Property.object(), // The object with the heart mesh
    };

    static onRegister(engine) {
        engine.registerComponent(AudioSource);
        engine.registerComponent(CursorTarget);
    }

    returnPos = new Float32Array(3);

    /* State variables */
    currentSpeed = 1.0;
    greyLevel = 0.0; // 0 = no grey, 1 = fully grey

    start() {
        // Button mesh for hover effects
        this.mesh = this.buttonMeshObject.getComponent(MeshComponent);
        this.defaultMaterial = this.mesh.material;
        this.buttonMeshObject.getTranslationLocal(this.returnPos);

        // Cursor target setup
        this.target = this.object.getComponent(CursorTarget) || this.object.addComponent(CursorTarget);

        // Audio setup
        this.soundClick = this.object.addComponent(AudioSource, {
            src: 'sfx/click.wav',
            hrtf: true,
        });
        this.soundUnClick = this.object.addComponent(AudioSource, {
            src: 'sfx/unclick.wav',
            hrtf: true,
        });

        /* Get heart components */
        if (this.heart) {
            this.heartAnimator = this.heart.getComponent('animation');
            this.heartMesh = this.heart.getComponent(MeshComponent);
            
            // Store original color if available
            if (this.heartMesh && this.heartMesh.material) {
                // Try different color properties depending on material type
                this.originalColor = 
                    this.heartMesh.material.baseColorFactor || 
                    this.heartMesh.material.diffuseColor || 
                    [1.0, 0.0, 0.0, 1.0]; // default red
                
                console.log("Original heart color:", this.originalColor);
            }
        }
    }

    onActivate() {
        this.target.onHover.add(this.onHover);
        this.target.onUnhover.add(this.onUnhover);
        this.target.onDown.add(this.onDown);
        this.target.onUp.add(this.onUp);
    }

    onDeactivate() {
        this.target.onHover.remove(this.onHover);
        this.target.onUnhover.remove(this.onUnhover);
        this.target.onDown.remove(this.onDown);
        this.target.onUp.remove(this.onUp);
    }

    onHover = (_, cursor) => {
        if (this.mesh && this.hoverMaterial) {
            this.mesh.material = this.hoverMaterial;
        }
    };

    onDown = (_, cursor) => {
        this.soundClick.play();
        
        // Button press animation
        if (this.buttonMeshObject) {
            this.buttonMeshObject.translate([0.0, -0.1, 0.0]);
        }

        /* Heart speed up animation */
        if (this.heartAnimator) {
            this.currentSpeed += 0.2;
            this.heartAnimator.speed = this.currentSpeed;
            console.log("Heart speed:", this.currentSpeed);
        }

        /* Grey down the heart */
        if (this.heartMesh && this.heartMesh.material) {
            this.greyLevel += 0.15; // increase grey by 15% each click
            if (this.greyLevel > 1.0) this.greyLevel = 1.0; // clamp to max

            // Calculate new color by interpolating between original and grey
            const grey = 0.5; // target grey value
            const newColor = [
                this.originalColor[0] * (1 - this.greyLevel) + grey * this.greyLevel, // R
                this.originalColor[1] * (1 - this.greyLevel) + grey * this.greyLevel, // G  
                this.originalColor[2] * (1 - this.greyLevel) + grey * this.greyLevel, // B
                this.originalColor[3] // A (alpha)
            ];

            // Try to set the color using different property names
            try {
                if (this.heartMesh.material.baseColorFactor !== undefined) {
                    this.heartMesh.material.baseColorFactor = newColor;
                } else if (this.heartMesh.material.diffuseColor !== undefined) {
                    this.heartMesh.material.diffuseColor = newColor;
                } else {
                    console.warn("Could not find color property on heart material");
                }
                console.log("Heart color updated to:", newColor);
            } catch (error) {
                console.error("Error updating heart color:", error);
            }
        }
    };

    onUp = (_, cursor) => {
        this.soundUnClick.play();
        
        // Return button to original position
        if (this.buttonMeshObject) {
            this.buttonMeshObject.setTranslationLocal(this.returnPos);
        }
    };

    onUnhover = (_, cursor) => {
        if (this.mesh && this.defaultMaterial) {
            this.mesh.material = this.defaultMaterial;
        }
    };
}