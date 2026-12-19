import gsap from 'gsap'
import * as THREE from 'three'
import { Text } from 'troika-three-text'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100000)
camera.position.z = 2

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)


const material = new THREE.ShaderMaterial({

  side: THREE.DoubleSide,
  transparent: true,
  uniforms: {
    direction: { value: 1 },
    progress: { value: 0.0 },
    color: { value: new THREE.Color(0xffffff) },
    opacity: { value: 1.0 }
  },
  vertexShader: `
  uniform float progress;
  uniform float direction;

  #define PI 3.1415926538

  vec3 rotateAxis(vec3 p, vec3 axis, float angle) {
        return mix(dot(axis, p)*axis, p, cos(angle)) + cross(axis,p)*sin(angle);  
  }  

  void main() {
      vec3 pos = position;
      
      float twirlPeriod = sin(progress * PI*2.);

      // float rotateAngle =  PI * 4. * progress;
      float rotateAngle = -direction * pow(sin(progress * PI), 1.5) * PI * 2.;

      float twirlAngle = -sin(uv.x -.5) * pow(twirlPeriod, 2.0) * -4.;

      float twirlRotate = rotateAngle + twirlAngle;

      pos = rotateAxis(pos, vec3(1., 0., 0.), twirlRotate);

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`,
  fragmentShader: `
  uniform float progress;
  uniform vec3 color;
  uniform float opacity;
  #define PI 3.1415926538
  void main() {
    gl_FragColor.rgba = vec4(color, opacity);
  }
`}
)

const texts = [
  'Fomosphere',
  'Discobrain',
  'Cyberfly',
  'TwisterToy',
]

const textObjects = texts.map((text, index) => {
  const myText = new Text()
  myText.text = text
  myText.font = 'aften_screen.woff'
  myText.anchorX = "center"
  myText.anchorY = "middle"
  myText.color = "white"
  myText.fontSize = 100
  myText.letterSpacing = -0.06
  myText.position.set(index * (innerWidth / 2), 0, 100)
  myText.material = material.clone()
  myText.glyphGeometryDetail = 20
  myText.transparent = true
  scene.add(myText)
  return myText
})

let current = 0
let isAnimating = false
window.addEventListener('wheel', (event) => {
  if (isAnimating) return
  isAnimating = true
  const direction = Math.sign(event.deltaY)
  const next = (current + direction + textObjects.length) % textObjects.length


  textObjects[next].material.uniforms.opacity.value = 1
  textObjects[next].material.uniforms.progress.value = 0
  textObjects[next].material.uniforms.direction.value = direction
  textObjects[next].position.x = direction * (innerWidth / 2) + (direction * 100)

  textObjects[current].material.uniforms.progress.value = 0
  textObjects[current].material.uniforms.direction.value = direction


  gsap.to(textObjects[current].material.uniforms.progress, {
    value: .5,
    duration: 1,
    onComplete: () => {
      isAnimating = false
    }
  })
  gsap.to(textObjects[current].material.uniforms.progress, {
    value: .5,
    duration: 1,
    onComplete: () => {
      isAnimating = false
    }
  })
  gsap.to(textObjects[next].material.uniforms.progress, {
    value: .5,
    duration: 1,
  })

  gsap.to(textObjects[next].position, { x: 0, duration: 1 })
  gsap.to(textObjects[current].position, { x: (innerWidth / 2) * -direction, duration: 1 })

  current = next

})

const cubeGeometry = new THREE.BoxGeometry(300, 300, 300)
const cubeMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 })
const newCube = new THREE.Mesh(cubeGeometry, cubeMaterial)
newCube.position.set(0, 0, -200)
scene.add(newCube)

function animate() {
  newCube.rotation.x += 0.01
  newCube.rotation.y += 0.01
  requestAnimationFrame(animate)
  renderer.render(scene, camera)
}

animate()


function onWindowResize() {
  const width = window.innerWidth
  const height = window.innerHeight
  renderer.setSize(width, height)
  camera.aspect = width / height
  camera.fov = (180 * (2 * Math.atan(height / 2 / 800))) / Math.PI
  camera.position.set(0, 0, 800)
  camera.updateProjectionMatrix()
}

window.addEventListener('resize', onWindowResize)
onWindowResize()
