{
  description = "incentro-assignment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    systems.url = "github:nix-systems/default";
    flake-parts.url = "github:hercules-ci/flake-parts";
  };

  outputs =
    inputs@{
      flake-parts,
      systems,
      ...
    }:
    flake-parts.lib.mkFlake { inherit inputs; } (
      { self, config, ... }:
      {
        imports = [ ];

        systems = import systems;

        perSystem =
          {
            self',
            config,
            lib,
            pkgs,
            system,
            ...
          }:
          let

            commonDeps = with pkgs; [
              pnpm
              nodejs
              watchexec
            ];

          in
          {
            devShells = {
              default = pkgs.mkShell {
                packages = with pkgs; [ just ] ++ commonDeps;

                shellHook = ''
                  just --list

                  export PATH="$(pwd)/node_modules/.bin:$PATH"
                '';
              };
            };
          };
      }
    );

  nixConfig = {
    extra-substituters = [
      "https://nix-community.cachix.org"
      "https://roelhem.cachix.org"
    ];

    extra-trusted-public-keys = [
      "nix-community.cachix.org-1:mB9FSh9qf2dCimDSUo8Zy7bkq5CX+/rkCWyvRCYg3Fs="
      "roelhem.cachix.org-1:6UktCbfTJhgub82/RuVYKw6645qrrEwDGJMjhBQYYCA="
    ];

    allow-import-from-derivation = "true";
  };
}
