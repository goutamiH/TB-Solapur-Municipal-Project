# import os
# import numpy as np
# import pandas as pd
# import tensorflow as tf
# from tensorflow.keras.applications import VGG16, ResNet50
# from tensorflow.keras.layers import *
# from tensorflow.keras.models import Model
# from tensorflow.keras.optimizers import Adam
# from tensorflow.keras.preprocessing.image import load_img, img_to_array
# from sklearn.model_selection import train_test_split
# from sklearn.preprocessing import StandardScaler

# # ------------------------------------------------------------
# # Load CSV with handcrafted features
# # ------------------------------------------------------------
# df = pd.read_csv("classical&Domain_lung_features.csv")

# # Auto-create labels from filename if not present
# if "label" not in df.columns:
#     df["label"] = df["image_name"].apply(lambda x: 1 if "TB" in x.upper() else 0)

# labels = df["label"].values

# # Drop non-feature columns
# feature_cols = [c for c in df.columns if c not in ["image_name", "label"]]
# X_feats = df[feature_cols].values

# # Normalize handcrafted features
# scaler = StandardScaler()
# X_feats_norm = scaler.fit_transform(X_feats)

# # ------------------------------------------------------------
# # Load image dataset for CNN input
# # ------------------------------------------------------------
# IMG_SIZE = 224
# image_folder = r"E:\SEM-3\Normal_TB_2000\Segmented_Lungs"   # <-- change to your segmented lung image folder

# images = []

# for name in df["image_name"]:
#     path = os.path.join(image_folder, name)
#     img = load_img(path, target_size=(IMG_SIZE, IMG_SIZE), color_mode='rgb')
#     img = img_to_array(img) / 255.0
#     images.append(img)

# X_img = np.array(images)

# # ------------------------------------------------------------
# # Train-test split
# # ------------------------------------------------------------
# X_img_train, X_img_test, X_feats_train, X_feats_test, y_train, y_test = train_test_split(
#     X_img, X_feats_norm, labels, test_size=0.2, random_state=42
# )

# # ------------------------------------------------------------
# # Choose Model: VGG16 OR ResNet50
# # ------------------------------------------------------------
# BACKBONE = "resnet50"      # change to: "vgg16"

# if BACKBONE == "vgg16":
#     base = VGG16(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))
# elif BACKBONE == "resnet50":
#     base = ResNet50(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))

# # Freeze backbone
# for layer in base.layers:
#     layer.trainable = False

# # CNN branch
# x = base.output
# x = GlobalAveragePooling2D()(x)
# cnn_feature_vec = Dense(256, activation="relu")(x)

# # Handcrafted feature branch
# feat_input = Input(shape=(X_feats_train.shape[1],))
# feat_dense = Dense(128, activation="relu")(feat_input)

# # Fusion
# merged = Concatenate()([cnn_feature_vec, feat_dense])
# merged = Dense(128, activation="relu")(merged)
# merged = Dropout(0.3)(merged)
# merged = Dense(64, activation="relu")(merged)
# output = Dense(1, activation="sigmoid")(merged)

# # Final model
# model = Model(inputs=[base.input, feat_input], outputs=output)

# model.compile(optimizer=Adam(1e-4), loss="binary_crossentropy", metrics=["accuracy"])

# model.summary()

# # ------------------------------------------------------------
# # Train
# # ------------------------------------------------------------
# history = model.fit(
#     [X_img_train, X_feats_train],
#     y_train,
#     validation_split=0.2,
#     epochs=5,
#     batch_size=16,
#     verbose=1
# )

# # ------------------------------------------------------------
# # Evaluate
# # ------------------------------------------------------------
# loss, acc = model.evaluate([X_img_test, X_feats_test], y_test, verbose=1)
# print("✅ Test Accuracy =", acc)

# # Save model + scaler
# model.save("resnet50_model.h5")
# # import joblib
# # joblib.dump(scaler, "feature_scaler.pkl")

# # print("🔥 Training complete! Model saved as tb_fusion_model.h5")
import os
import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.applications import (
    VGG16, ResNet50, InceptionV3
)
from tensorflow.keras.layers import *
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.preprocessing.image import load_img, img_to_array
from sklearn.model_selection import train_test_split

# ------------------------------------------------------------
# Load CSV (only using image names + labels)
# ------------------------------------------------------------
df = pd.read_csv("classical&Domain_lung_features.csv")

# Auto-create labels from filename
if "label" not in df.columns:
    df["label"] = df["image_name"].apply(lambda x: 1 if "TB" in x.upper() else 0)

labels = df["label"].values

# ------------------------------------------------------------
# Load image dataset only
# ------------------------------------------------------------
IMG_SIZE = 224
image_folder = r"E:\SEM-3\Normal_TB_2000\Segmented_Lungs"

images = []

for name in df["image_name"]:
    path = os.path.join(image_folder, name)
    img = load_img(path, target_size=(IMG_SIZE, IMG_SIZE), color_mode='rgb')
    img = img_to_array(img) / 255.0
    images.append(img)

X_img = np.array(images)

# ------------------------------------------------------------
# Train-test split
# ------------------------------------------------------------
X_train, X_test, y_train, y_test = train_test_split(
    X_img, labels, test_size=0.2, random_state=42
)

# ------------------------------------------------------------
# Choose Backbone Model
# Options: "resnet50", "vgg16", "inceptionv3", "convnext"
# ------------------------------------------------------------
BACKBONE = "vgg16"      # change this line to test different models

if BACKBONE == "vgg16":
    base = VGG16(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))

elif BACKBONE == "resnet50":
    base = ResNet50(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))

elif BACKBONE == "inceptionv3":
    base = InceptionV3(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))

elif BACKBONE == "convnext":
    base = ConvNeXtTiny(weights="imagenet", include_top=False, input_shape=(IMG_SIZE, IMG_SIZE, 3))

# Freeze backbone
base.trainable = False

# ------------------------------------------------------------
# Build image-only classifier
# ------------------------------------------------------------
x = base.output
x = GlobalAveragePooling2D()(x)
x = Dense(256, activation="relu")(x)
x = Dropout(0.3)(x)
x = Dense(64, activation="relu")(x)
output = Dense(1, activation="sigmoid")(x)

model = Model(inputs=base.input, outputs=output)

model.compile(optimizer=Adam(1e-4),
              loss="binary_crossentropy",
              metrics=["accuracy"])

model.summary()

# ------------------------------------------------------------
# Train
# ------------------------------------------------------------
history = model.fit(
    X_train,
    y_train,
    validation_split=0.3,
    epochs=10,
    batch_size=16,
    verbose=1
)

# ------------------------------------------------------------
# Evaluate
# ------------------------------------------------------------
loss, acc = model.evaluate(X_test, y_test, verbose=1)
print("✅ Test Accuracy =", acc)

# Save model
model.save(f"tb_fusion_model.h5")

print(f"🔥 Training complete! Model saved as tb_.h5")
