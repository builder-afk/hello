import sharp from 'sharp';
import { readdir, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const assetsDir = join(__dirname, '../src/assets');
const outputDir = join(__dirname, '../dist/assets');

async function optimizeImages() {
  try {
    // Ensure output directory exists
    await mkdir(outputDir, { recursive: true });

    const files = await readdir(assetsDir);
    const imageFiles = files.filter(
      (file) => /\.(png|jpg|jpeg)$/i.test(file)
    );

    console.log(`Found ${imageFiles.length} images to optimize`);

    for (const file of imageFiles) {
      const inputPath = join(assetsDir, file);
      const outputPath = join(outputDir, file);

      try {
        await sharp(inputPath)
          .webp({ quality: 80 }) // Convert to WebP with 80% quality
          .toFile(outputPath.replace(/\.(png|jpg|jpeg)$/i, '.webp'));

        console.log(`✓ Optimized ${file} → WebP`);
      } catch (error) {
        console.error(`✗ Failed to optimize ${file}:`, error);
      }
    }

    console.log('\nImage optimization complete!');
  } catch (error) {
    console.error('Error during image optimization:', error);
    process.exit(1);
  }
}

optimizeImages();
