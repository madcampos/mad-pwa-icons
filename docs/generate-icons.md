# `generate-icons`

Generate PWA icons.

## Usage

```bash
generate-icons --source <svg-path> --manifest <manifest-path> --output <output-path> [--ios <ios-icon-path>] [--favicon <favicon-path>]
generate-icons --help
```

| Option Name  | Flag | Type      | Default | Description                                                         |
| :----------- | :--- | :-------- | :------ | :------------------------------------------------------------------ |
| `--source`   | `-s` | `string`  |         | The source SVG file to use for generating the icons. (**Required**) |
| `--manifest` | `-m` | `string`  |         | The PWA manifest file. (**Required**)                               |
| `--output`   | `-o` | `string`  |         | The folder to output the generated files. (**Required**)            |
| `--ios`      | `-i` | `string`  |         | If present, the path to the iOS icon.                               |
| `--favicon`  | `-f` | `string`  |         | If present, the path for the favicon.ico file.                      |
| `--help`     | `-h` | `boolean` | `false` | Display the help message.                                           |
