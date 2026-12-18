terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

locals {
  env = terraform.workspace
  instance_types = {
    dev     = "t3.micro"
    staging = "t3.small"
    prod    = "t3.medium"
  }
}

resource "aws_vpc" "shop_vpc" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name        = "shop-${local.env}-vpc"
    Environment = local.env
    Project     = "devops-individual"
  }
}

resource "aws_subnet" "shop_public" {
  vpc_id                  = aws_vpc.shop_vpc.id
  cidr_block              = var.public_subnet_cidr
  map_public_ip_on_launch = true

  tags = {
    Name        = "shop-${local.env}-public-subnet"
    Environment = local.env
  }
}

output "vpc_id" {
  value = aws_vpc.shop_vpc.id
}

output "selected_instance_type" {
  value = lookup(local.instance_types, local.env, "t3.micro")
}