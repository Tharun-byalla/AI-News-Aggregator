from django.http import HttpResponse


def home(request):
    return HttpResponse("AI News Aggregator API is running!")
