from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    confirm_password = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User
        fields = [
            "username",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "password",
            "confirm_password",
        ]

        extra_kwargs = {
            "first_name": {
                "required": False,
                "allow_blank": True
            },
            "last_name": {
                "required": False,
                "allow_blank": True
            },
            "email": {
                "required": False,
                "allow_blank": True
            },
            "phone_number": {
                "required": False,
                "allow_blank": True
            },
        }

    def validate(self, data):

        if data["password"] != data["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return data

    def create(self, validated_data):

        validated_data.pop("confirm_password", None)

        username = validated_data.get("username")
        password = validated_data.get("password")

        first_name = validated_data.get("first_name", "")
        last_name = validated_data.get("last_name", "")
        email = validated_data.get("email", "")
        phone_number = validated_data.get("phone_number", "")

        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            email=email,
            phone_number=phone_number,
        )

        return user


class UpdateProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "first_name",
            "last_name",
            "email",
            "phone_number",
        ]

        extra_kwargs = {
            "first_name": {
                "required": False,
                "allow_blank": True
            },
            "last_name": {
                "required": False,
                "allow_blank": True
            },
            "email": {
                "required": False,
                "allow_blank": True
            },
            "phone_number": {
                "required": False,
                "allow_blank": True
            },
        }


class ChangePasswordSerializer(serializers.Serializer):

    old_password = serializers.CharField(
        write_only=True
    )

    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    confirm_new_password = serializers.CharField(
        write_only=True
    )

    def validate(self, data):

        if data["new_password"] != data["confirm_new_password"]:
            raise serializers.ValidationError({
                "confirm_new_password": "New passwords do not match."
            })

        return data


class LogoutSerializer(serializers.Serializer):

    refresh = serializers.CharField(
        required=True
    )
