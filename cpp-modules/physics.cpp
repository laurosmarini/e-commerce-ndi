// physics.cpp
#include <cmath>
#include <vector>

// Structure to represent a 3D vector
struct Vector3 {
    float x, y, z;
    
    Vector3() : x(0), y(0), z(0) {}
    Vector3(float x, float y, float z) : x(x), y(y), z(z) {}
    
    Vector3 operator+(const Vector3& other) const {
        return Vector3(x + other.x, y + other.y, z + other.z);
    }
    
    Vector3 operator-(const Vector3& other) const {
        return Vector3(x - other.x, y - other.y, z - other.z);
    }
    
    Vector3 operator*(float scalar) const {
        return Vector3(x * scalar, y * scalar, z * scalar);
    }
    
    float dot(const Vector3& other) const {
        return x * other.x + y * other.y + z * other.z;
    }
    
    Vector3 cross(const Vector3& other) const {
        return Vector3(
            y * other.z - z * other.y,
            z * other.x - x * other.z,
            x * other.y - y * other.x
        );
    }
    
    float length() const {
        return sqrt(x * x + y * y + z * z);
    }
    
    Vector3 normalize() const {
        float len = length();
        if (len > 0) {
            return Vector3(x / len, y / len, z / len);
        }
        return Vector3(0, 0, 0);
    }
};

// Structure to represent a rigid body
struct RigidBody {
    Vector3 position;
    Vector3 velocity;
    Vector3 acceleration;
    float mass;
    bool isStatic;
    
    RigidBody() : position(0, 0, 0), velocity(0, 0, 0), acceleration(0, 0, 0), mass(1.0f), isStatic(false) {}
    
    void applyForce(const Vector3& force) {
        if (!isStatic) {
            acceleration = acceleration + force * (1.0f / mass);
        }
    }
    
    void update(float deltaTime) {
        if (!isStatic) {
            velocity = velocity + acceleration * deltaTime;
            position = position + velocity * deltaTime;
            acceleration = acceleration * 0.98f; // Simple damping
        }
    }
};

// Export C functions for use in JavaScript
extern "C" {
    // Create a new rigid body
    RigidBody* createRigidBody(float mass, bool isStatic) {
        RigidBody* body = new RigidBody();
        body->mass = mass;
        body->isStatic = isStatic;
        return body;
    }
    
    // Destroy a rigid body
    void destroyRigidBody(RigidBody* body) {
        delete body;
    }
    
    // Set position of a rigid body
    void setRigidBodyPosition(RigidBody* body, float x, float y, float z) {
        body->position = Vector3(x, y, z);
    }
    
    // Get position of a rigid body
    void getRigidBodyPosition(RigidBody* body, float* x, float* y, float* z) {
        *x = body->position.x;
        *y = body->position.y;
        *z = body->position.z;
    }
    
    // Apply force to a rigid body
    void applyForceToRigidBody(RigidBody* body, float fx, float fy, float fz) {
        body->applyForce(Vector3(fx, fy, fz));
    }
    
    // Update physics simulation
    void updateRigidBody(RigidBody* body, float deltaTime) {
        body->update(deltaTime);
    }
    
    // Simple collision detection between two spheres
    bool checkSphereCollision(float x1, float y1, float z1, float radius1,
                             float x2, float y2, float z2, float radius2) {
        float dx = x2 - x1;
        float dy = y2 - y1;
        float dz = z2 - z1;
        float distance = sqrt(dx * dx + dy * dy + dz * dz);
        return distance < (radius1 + radius2);
    }
}