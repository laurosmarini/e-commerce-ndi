use wasm_bindgen::prelude::*;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[wasm_bindgen]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to the gesture recognition module.", name)
}

#[wasm_bindgen]
pub struct GestureRecognizer {
    confidence_threshold: f32,
}

#[wasm_bindgen]
impl GestureRecognizer {
    #[wasm_bindgen(constructor)]
    pub fn new(confidence_threshold: f32) -> GestureRecognizer {
        GestureRecognizer {
            confidence_threshold,
        }
    }
    
    #[wasm_bindgen]
    pub fn recognize_gesture(&self, landmarks: &[f64]) -> String {
        // This is a simplified gesture recognition algorithm
        // In a real implementation, this would be much more complex
        if landmarks.len() < 21 * 3 {
            return "INVALID".to_string();
        }
        
        // Check if hand is open (simplified check)
        let thumb_tip = landmarks[4 * 3 + 1];  // Y coordinate of thumb tip
        let index_tip = landmarks[8 * 3 + 1];  // Y coordinate of index tip
        let middle_tip = landmarks[12 * 3 + 1]; // Y coordinate of middle tip
        let ring_tip = landmarks[16 * 3 + 1];   // Y coordinate of ring tip
        let pinky_tip = landmarks[20 * 3 + 1];  // Y coordinate of pinky tip
        
        // Simple check for open hand (all fingers extended)
        if thumb_tip < index_tip && 
           index_tip < middle_tip && 
           middle_tip < ring_tip && 
           ring_tip < pinky_tip {
            return "OPEN_HAND".to_string();
        }
        
        // Check for fist (all fingers curled)
        if thumb_tip > index_tip && 
           index_tip > middle_tip && 
           middle_tip > ring_tip && 
           ring_tip > pinky_tip {
            return "FIST".to_string();
        }
        
        // Check for pinch (thumb and index finger close together)
        let thumb_x = landmarks[4 * 3];      // X coordinate of thumb tip
        let index_x = landmarks[8 * 3];      // X coordinate of index tip
        let distance = ((thumb_x - index_x).powi(2)).sqrt();
        
        if distance < 0.1 {
            return "PINCH".to_string();
        }
        
        "UNKNOWN".to_string()
    }
    
    #[wasm_bindgen]
    pub fn get_confidence_threshold(&self) -> f32 {
        self.confidence_threshold
    }
    
    #[wasm_bindgen]
    pub fn set_confidence_threshold(&mut self, threshold: f32) {
        self.confidence_threshold = threshold;
    }
}