import os
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import InceptionV3
from tensorflow.keras.applications.inception_v3 import preprocess_input
from tensorflow.keras.models import Model
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

# --------------------------------------------------
# 1. PATHS & PARAMETERS
# --------------------------------------------------

DATASET_PATH = r"C:\Users\HP\OneDrive\Desktop\archive\TB_Chest_Radiography_Database"

IMG_SIZE = 299
BATCH_SIZE = 16
EPOCHS = 10
LEARNING_RATE = 1e-4

# --------------------------------------------------
# 2. DATA GENERATORS
# --------------------------------------------------
# Data augmentation for training
train_datagen = ImageDataGenerator(
    preprocessing_function=preprocess_input,
    validation_split=0.2,
    rotation_range=15,
    zoom_range=0.1,
    width_shift_range=0.05,
    height_shift_range=0.05,
    horizontal_flip=True
)

train_generator = train_datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="binary",
    subset="training",
    shuffle=True
)

val_generator = train_datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(IMG_SIZE, IMG_SIZE),
    batch_size=BATCH_SIZE,
    class_mode="binary",
    subset="validation",
    shuffle=False
)

print("Class mapping:", train_generator.class_indices)

# --------------------------------------------------
# 3. LOAD PRETRAINED INCEPTIONV3
# --------------------------------------------------

base_model = InceptionV3(
    weights="imagenet",
    include_top=False,
    input_shape=(IMG_SIZE, IMG_SIZE, 3)
)

# Freeze base model initially
for layer in base_model.layers:
    layer.trainable = False

# --------------------------------------------------
# 4. CUSTOM CLASSIFICATION HEAD
# --------------------------------------------------

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(256, activation="relu")(x)
x = Dropout(0.5)(x)
output = Dense(1, activation="sigmoid")(x)

model = Model(inputs=base_model.input, outputs=output)

# --------------------------------------------------
# 5. COMPILE MODEL
# --------------------------------------------------

model.compile(
    optimizer=Adam(learning_rate=LEARNING_RATE),
    loss="binary_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# --------------------------------------------------
# 6. CALLBACKS
# --------------------------------------------------

callbacks = [
    EarlyStopping(
        monitor="val_loss",
        patience=5,
        restore_best_weights=True
    ),
    ModelCheckpoint(
        "inceptionv3_tb_best_model.h5",
        monitor="val_loss",
        save_best_only=True
    )
]

# --------------------------------------------------
# 7. TRAIN MODEL (FEATURE EXTRACTION PHASE)
# --------------------------------------------------

history = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=EPOCHS,
    callbacks=callbacks
)

# --------------------------------------------------
# 8. FINE-TUNING (OPTIONAL BUT RECOMMENDED)
# --------------------------------------------------

# Unfreeze top layers of InceptionV3
for layer in base_model.layers[-50:]:
    layer.trainable = True

model.compile(
    optimizer=Adam(learning_rate=1e-5),
    loss="binary_crossentropy",
    metrics=["accuracy"]
)

print("\nStarting Fine-Tuning...\n")

history_finetune = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=10,
    callbacks=callbacks
)

# --------------------------------------------------
# 9. SAVE FINAL MODEL
# --------------------------------------------------

model.save("inceptionv3_tb_model")
print("Model training complete and saved successfully.")
