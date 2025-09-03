use wasm_bindgen::prelude::*;
use serde::{Deserialize, Serialize};

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[derive(Serialize, Deserialize, Debug)]
#[wasm_bindgen]
pub struct ModelData {
    vertices: Vec<f32>,
    indices: Vec<u32>,
    textures: Vec<String>,
}

#[wasm_bindgen]
impl ModelData {
    #[wasm_bindgen(constructor)]
    pub fn new() -> ModelData {
        ModelData {
            vertices: vec![],
            indices: vec![],
            textures: vec![],
        }
    }
    
    #[wasm_bindgen]
    pub fn add_vertex(&mut self, x: f32, y: f32, z: f32) {
        self.vertices.push(x);
        self.vertices.push(y);
        self.vertices.push(z);
    }
    
    #[wasm_bindgen]
    pub fn add_index(&mut self, index: u32) {
        self.indices.push(index);
    }
    
    #[wasm_bindgen]
    pub fn add_texture(&mut self, texture: String) {
        self.textures.push(texture);
    }
    
    #[wasm_bindgen]
    pub fn get_vertex_count(&self) -> usize {
        self.vertices.len() / 3
    }
    
    #[wasm_bindgen]
    pub fn get_index_count(&self) -> usize {
        self.indices.len()
    }
    
    #[wasm_bindgen]
    pub fn get_texture_count(&self) -> usize {
        self.textures.len()
    }
    
    #[wasm_bindgen]
    pub fn simplify_mesh(&mut self, target_vertex_count: usize) {
        // Simplified mesh simplification algorithm
        // In a real implementation, this would use a proper mesh decimation algorithm
        if self.vertices.len() > target_vertex_count * 3 {
            self.vertices.truncate(target_vertex_count * 3);
        }
        
        if self.indices.len() > target_vertex_count {
            self.indices.truncate(target_vertex_count);
        }
    }
    
    #[wasm_bindgen]
    pub fn compress_textures(&mut self) {
        // Simulated texture compression
        // In a real implementation, this would use a proper compression algorithm
        for texture in &mut self.textures {
            *texture = format!("compressed_{}", texture);
        }
    }
}

#[wasm_bindgen]
pub fn process_model_data(json_data: &str) -> String {
    match serde_json::from_str::<ModelData>(json_data) {
        Ok(mut model) => {
            // Process the model data
            model.simplify_mesh(model.get_vertex_count() / 2);
            model.compress_textures();
            
            // Return processed model as JSON
            match serde_json::to_string(&model) {
                Ok(result) => result,
                Err(_) => "Error serializing processed model".to_string(),
            }
        }
        Err(_) => "Error parsing model data".to_string(),
    }
}